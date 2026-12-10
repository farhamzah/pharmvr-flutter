<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class DeployBootstrap extends Command
{
    protected $signature = 'deploy:bootstrap
        {--import-url= : mysqldump URL to import when the database is empty (default: DB_IMPORT_URL)}
        {--migrate : Run migrations (default: RUN_MIGRATIONS)}
        {--seed : Seed reference content into an empty database (default: RUN_SEED)}';

    protected $description = 'Container start-up: one-time SQL dump import and migrations, serialized across instances';

    private const LOCK_NAME = 'pharmvr_deploy_bootstrap';

    private const LOCK_TIMEOUT_SECONDS = 600;

    /**
     * Reference content only. AdminUserSeeder/UserSeeder (hard-coded public
     * passwords) and VrSeeder/AiSeeder (demo data via factories, dev-only) are
     * deliberately left out of production.
     */
    private const PRODUCTION_SEEDERS = [
        \Database\Seeders\ContentSeeder::class,
        \Database\Seeders\EducationModuleSeeder::class,
        \Database\Seeders\SceneSeeder::class,
        \Database\Seeders\VrSceneContentSeeder::class,
        \Database\Seeders\VrSceneLayoutSeeder::class,
        \Database\Seeders\AssessmentSeeder::class,
        \Database\Seeders\HygieneAssessmentSeeder::class,
        \Database\Seeders\GmpStandardRoomAssessmentSeeder::class,
        \Database\Seeders\ProductionPathAssessmentSeeder::class,
    ];

    public function handle(): int
    {
        $importUrl = $this->option('import-url') ?: config('deploy.import_url');
        $migrate = $this->option('migrate') || config('deploy.run_migrations');
        $seed = $this->option('seed') || config('deploy.run_seed');

        if (!$importUrl && !$migrate && !$seed) {
            return self::SUCCESS;
        }

        $useLock = DB::getDriverName() === 'mysql';
        if ($useLock) {
            $this->line('Waiting for deploy lock...');
            $got = DB::selectOne('SELECT GET_LOCK(?, ?) AS acquired', [self::LOCK_NAME, self::LOCK_TIMEOUT_SECONDS]);
            if ((int) ($got->acquired ?? 0) !== 1) {
                $this->error('Could not acquire deploy lock.');
                return self::FAILURE;
            }
        }

        try {
            if ($importUrl) {
                $this->importDump($importUrl);
            }

            if ($migrate) {
                $this->call('migrate', ['--force' => true]);
            }

            if ($seed) {
                $this->seedEmptyDatabase();
            }
        } finally {
            if ($useLock) {
                DB::selectOne('SELECT RELEASE_LOCK(?) AS released', [self::LOCK_NAME]);
            }
        }

        return self::SUCCESS;
    }

    private function seedEmptyDatabase(): void
    {
        if (!Schema::hasTable('users')) {
            $this->warn('Seed skipped: run migrations first (RUN_MIGRATIONS=true).');
            return;
        }
        if (DB::table('users')->exists()) {
            $this->line('Seed skipped: database already has users. Remove RUN_SEED.');
            return;
        }

        $email = trim((string) config('deploy.admin_email'));
        $password = (string) config('deploy.admin_password');
        if ($email === '' || strlen($password) < 12) {
            throw new RuntimeException('RUN_SEED needs ADMIN_EMAIL and ADMIN_PASSWORD (min 12 characters).');
        }

        $this->call('db:seed', ['--class' => \Database\Seeders\RbacSeeder::class, '--force' => true]);

        // Created before the content seeders, which attribute records to user #1.
        $admin = User::create([
            'name' => (string) config('deploy.admin_name', 'PharmVR Super Admin'),
            'email' => $email,
            'password' => Hash::make($password),
            'role' => User::ROLE_SUPER_ADMIN,
            'status' => User::STATUS_ACTIVE,
        ] + (Schema::hasColumn('users', 'can_bypass_prerequisites') ? ['can_bypass_prerequisites' => true] : []));
        $admin->assignRole('super-admin');
        $this->info("Super admin created: {$email}");

        foreach (self::PRODUCTION_SEEDERS as $seeder) {
            $this->call('db:seed', ['--class' => $seeder, '--force' => true]);
        }
    }

    private function importDump(string $url): void
    {
        if (Schema::hasTable('migrations') && DB::table('migrations')->exists()) {
            $this->warn('Database already contains data: dump import skipped. Remove DB_IMPORT_URL.');
            return;
        }

        if (!str_starts_with($url, 'https://')) {
            throw new RuntimeException('DB_IMPORT_URL must be an https:// link.');
        }

        $this->line('Downloading database dump...');
        $file = tempnam(sys_get_temp_dir(), 'dump');

        try {
            Http::timeout(300)->sink($file)->get($url)->throw();

            $count = $this->runStatements($file);
            $this->info("Database dump imported ({$count} statements).");
        } finally {
            @unlink($file);
        }
    }

    /**
     * Stream a mysqldump file statement by statement. mysqldump writes every
     * statement on lines ending with the delimiter and escapes newlines inside
     * values, so splitting on line ends is safe for its output.
     */
    private function runStatements(string $file): int
    {
        $isGzip = $this->isGzip($file);
        $handle = $isGzip ? gzopen($file, 'rb') : fopen($file, 'rb');
        if (!$handle) {
            throw new RuntimeException('Cannot open the downloaded dump.');
        }

        $delimiter = ';';
        $statement = '';
        $count = 0;

        try {
            while (($line = $isGzip ? gzgets($handle) : fgets($handle)) !== false) {
                $trimmed = trim($line);

                if ($statement === '') {
                    if ($trimmed === '' || str_starts_with($trimmed, '--')) {
                        continue;
                    }
                    if (preg_match('/^DELIMITER\s+(\S+)/i', $trimmed, $match)) {
                        $delimiter = $match[1];
                        continue;
                    }
                }

                $statement .= $line;

                if (str_ends_with($trimmed, $delimiter)) {
                    $sql = substr(rtrim($statement), 0, -strlen($delimiter));
                    if (trim($sql) !== '') {
                        DB::unprepared($sql);
                        $count++;
                    }
                    $statement = '';
                }
            }

            if (trim($statement) !== '') {
                DB::unprepared($statement);
                $count++;
            }
        } finally {
            $isGzip ? gzclose($handle) : fclose($handle);
        }

        return $count;
    }

    private function isGzip(string $file): bool
    {
        $handle = fopen($file, 'rb');
        $magic = $handle ? fread($handle, 2) : '';
        if ($handle) {
            fclose($handle);
        }

        return $magic === "\x1f\x8b";
    }
}
