<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\RegistrationSlugHold;

/**
 * Melepas alamat halaman milik pendaftaran yang pembayarannya kedaluwarsa
 * (RegistrationSlugHold::isLapsed()) saat pendaftar lain ingin memakainya:
 * dipanggil cek alamat di Daftar Showroom, pendaftaran baru, dan ganti alamat
 * di langkah bayar.
 */
class RegistrationSlugReleaseService
{
    private ShowroomRepository $showrooms;

    public function __construct(ShowroomRepository $showrooms)
    {
        $this->showrooms = $showrooms;
    }

    /** Id showroom pendaftaran yang memegang alamat ini dan boleh dilepas; null = tidak ada. */
    public function lapsedHolderId(string $slug, ?int $exceptShowroomId = null): ?int
    {
        $holder = $this->showrooms->findSlugHolder($slug);

        if ($holder === null || (int) $holder['id'] === $exceptShowroomId || (int) ($holder['owner_is_approved'] ?? 0) === 1) {
            return null;
        }

        $showroom = $this->showrooms->findById((int) $holder['id']);

        if ($showroom === null || ! RegistrationSlugHold::isLapsed(
            $showroom,
            false,
            $this->showrooms->ownerHasPaidOnce((int) $holder['user_id'])
        )) {
            return null;
        }

        return (int) $showroom['id'];
    }

    /**
     * Memindahkan showroom itu ke alamat sementara. false kalau keadaannya
     * sudah berubah (mis. pemiliknya baru saja membuat pembayaran baru).
     */
    public function release(int $showroomId, string $slug): bool
    {
        return $this->showrooms->releaseLapsedRegistrationSlug(
            $showroomId,
            $slug,
            RegistrationSlugHold::placeholder($slug, $showroomId),
            date('Y-m-d H:i:s')
        );
    }
}
