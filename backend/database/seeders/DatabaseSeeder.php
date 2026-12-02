<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RbacSeeder::class,
            AdminUserSeeder::class,
            UserSeeder::class,
            ContentSeeder::class,
            EducationModuleSeeder::class,
            SceneSeeder::class,
            VrSceneContentSeeder::class,
            VrSceneLayoutSeeder::class,
            AssessmentSeeder::class,
            HygieneAssessmentSeeder::class,
            GmpStandardRoomAssessmentSeeder::class,
            ProductionPathAssessmentSeeder::class,
            ProductionPathQuestionBankExpansionSeeder::class,
            VrSeeder::class,
            AiSeeder::class,
        ]);
    }
}
