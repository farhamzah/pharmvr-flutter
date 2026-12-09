<?php

namespace App\Services\Ai;

class AiChunkingService
{
    /**
     * Splits text into overlapping chunks for better semantic retrieval.
     */
    public function splitIntoChunks(string $text, int $chunkSize = 1000, int $overlap = 200): array
    {
        return array_map(
            fn (array $chunk) => $chunk['text'],
            $this->splitIntoStructuredChunks($text, $chunkSize, $overlap)
        );
    }

    /**
     * Splits text into chunks while preserving likely document sections.
     */
    public function splitIntoStructuredChunks(string $text, int $chunkSize = 1000, int $overlap = 200): array
    {
        $text = $this->normalizeDocumentText($text);

        if ($text === '') {
            return [];
        }

        $sections = $this->splitIntoSections($text);
        $chunks = [];

        foreach ($sections as $section) {
            foreach ($this->splitSectionText($section['text'], $chunkSize, $overlap) as $chunkText) {
                $chunks[] = [
                    'section_title' => $section['title'],
                    'text' => $chunkText,
                ];
            }
        }

        return $chunks;
    }

    /**
     * Estimate token count (rough approximation for now)
     */
    public function estimateTokenCount(string $text): int
    {
        // Simple word count * 1.3 as a rough proxy for tokens
        return ceil(str_word_count($text) * 1.3);
    }

    private function normalizeDocumentText(string $text): string
    {
        $text = str_replace(["\r\n", "\r"], "\n", $text);
        $lines = array_map(function (string $line) {
            return trim(preg_replace('/[ \t]+/', ' ', $line) ?? '');
        }, explode("\n", $text));

        $text = implode("\n", $lines);
        $text = preg_replace("/\n{3,}/", "\n\n", $text) ?? '';

        return trim($text);
    }

    private function splitIntoSections(string $text): array
    {
        $sections = [];
        $currentTitle = null;
        $buffer = [];

        foreach (explode("\n", $text) as $line) {
            if ($this->isLikelyHeading($line)) {
                $this->pushSection($sections, $currentTitle, $buffer);
                $currentTitle = mb_substr($line, 0, 160);
                $buffer = [$line];
                continue;
            }

            $buffer[] = $line;
        }

        $this->pushSection($sections, $currentTitle, $buffer);

        if (empty($sections)) {
            return [[
                'title' => null,
                'text' => $text,
            ]];
        }

        return $sections;
    }

    private function pushSection(array &$sections, ?string $title, array $buffer): void
    {
        $text = trim(implode("\n", $buffer));

        if ($text === '') {
            return;
        }

        $sections[] = [
            'title' => $title,
            'text' => $text,
        ];
    }

    private function isLikelyHeading(string $line): bool
    {
        $line = trim($line);
        $length = mb_strlen($line);

        if ($line === '' || $length > 120) {
            return false;
        }

        if (preg_match('/^(bab|bagian|chapter|section)\s+[\w\divxlc]+/i', $line)) {
            return true;
        }

        if (preg_match('/^(\d+(?:\.\d+)*|[A-Z])[\.)]?\s+[^\.\:]{3,}$/u', $line)) {
            return true;
        }

        $lettersOnly = preg_replace('/[^\pL]/u', '', $line) ?? '';

        return $length >= 8
            && !str_ends_with($line, '.')
            && $lettersOnly !== ''
            && mb_strtoupper($lettersOnly) === $lettersOnly;
    }

    private function splitSectionText(string $text, int $chunkSize, int $overlap): array
    {
        $length = mb_strlen($text);

        if ($length <= $chunkSize) {
            return [$text];
        }

        $chunks = [];
        $start = 0;
        $safeOverlap = max(0, min($overlap, (int) floor($chunkSize / 3)));

        while ($start < $length) {
            $remaining = $length - $start;

            if ($remaining <= $chunkSize) {
                $chunk = trim(mb_substr($text, $start));
                if ($chunk !== '') {
                    $chunks[] = $chunk;
                }
                break;
            }

            $window = mb_substr($text, $start, $chunkSize);
            $cutAt = $this->findBoundaryCut($window, $chunkSize);
            $chunk = trim(mb_substr($window, 0, $cutAt));

            if ($chunk !== '') {
                $chunks[] = $chunk;
            }

            $nextStart = $start + $cutAt - $safeOverlap;
            $start = $nextStart > $start ? $nextStart : $start + $cutAt;
        }

        return $chunks;
    }

    private function findBoundaryCut(string $window, int $chunkSize): int
    {
        $minCut = (int) floor($chunkSize * 0.6);
        $boundaries = ["\n\n", ". ", ".\n", "; ", "\n"];

        foreach ($boundaries as $boundary) {
            $position = mb_strrpos($window, $boundary);

            if ($position !== false && $position >= $minCut) {
                return $position + mb_strlen($boundary);
            }
        }

        return mb_strlen($window);
    }
}
