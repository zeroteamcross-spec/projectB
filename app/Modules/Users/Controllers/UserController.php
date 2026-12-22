<?php

declare(strict_types=1);

namespace App\Modules\Users\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Auth\Policies\ImpersonationPolicy;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Partners\Services\PartnerAdminService;
use App\Modules\Users\Requests\ChangePasswordRequest;
use App\Modules\Users\Requests\UpdateProfileRequest;
use App\Modules\Users\Services\UserService;

class UserController extends Controller
{
    private UserService $service;

    private ?AuthService $auth;

    private ?PartnerAdminService $partners;

    public function __construct(UserService $service, ?AuthService $auth = null, ?PartnerAdminService $partners = null)
    {
        parent::__construct();
        $this->auth = $auth;

        $this->service = $service;
        $this->partners = $partners;
    }

    public function me(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'user' => $this->service->profile((int) $user['id']),
        ], 'Profil user berhasil diambil.');
    }

    public function updateMe(Request $request): JsonResponse
    {
        ImpersonationPolicy::ensureSensitiveMutationAllowed(
            $request->auth(),
            'Profil affiliate tidak dapat diubah saat admin sedang login sebagai affiliate.'
        );
        $user = $this->user($request);
        $payload = (new UpdateProfileRequest($request))->validate();

        return JsonResponse::success([
            'user' => $this->service->updateProfile((int) $user['id'], $payload),
        ], 'Profil user berhasil diperbarui.');
    }

    public function changePassword(Request $request): JsonResponse
    {
        ImpersonationPolicy::ensureSensitiveMutationAllowed(
            $request->auth(),
            'Password affiliate tidak dapat diubah saat admin sedang login sebagai affiliate.'
        );
        $user = $this->user($request);
        $payload = (new ChangePasswordRequest($request))->validate();

        $this->service->changePassword((int) $user['id'], $payload);
        if ($this->auth !== null && ($user['role'] ?? null) === 'affiliate_admin') {
            $currentToken = $request->cookie((string) config('auth.remember_cookie.name', 'remember_me'));
            $this->auth->endOtherSessions((int) $user['id'], is_string($currentToken) ? $currentToken : null);
        }

        return JsonResponse::success([
            'changed' => true,
        ], 'Password berhasil diperbarui.');
    }

    public function show(Request $request): JsonResponse
    {
        $targetUserId = (int) $request->routeParam('id');
        $actor = AuthPolicy::ensureCanViewUser($request->user(), $targetUserId);
        $user = $this->service->profile($targetUserId);

        // "Dibawa oleh Mitra": hanya untuk admin, bukan untuk pemilik showroom.
        if ($this->partners !== null && is_array($user['showroom'] ?? null) && in_array($actor['role'] ?? null, ['admin', 'super_admin'], true)) {
            $user['showroom']['partner'] = $this->partners->partnerForShowroom((int) $user['showroom']['id']);
        }

        return JsonResponse::success([
            'user' => $user,
        ], 'Profil user berhasil diambil.');
    }

    public function approvalStatus(Request $request): JsonResponse
    {
        $targetUserId = (int) $request->routeParam('id');
        AuthPolicy::ensureCanViewApprovalStatus($request->user(), $targetUserId);

        return JsonResponse::success([
            'approval' => $this->service->approvalStatus($targetUserId),
        ], 'Status approval berhasil diambil.');
    }
}
