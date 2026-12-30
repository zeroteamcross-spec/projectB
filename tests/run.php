<?php

declare(strict_types=1);

require_once __DIR__ . '/../bootstrap/helpers.php';
require_once __DIR__ . '/../bootstrap/autoload.php';
require_once __DIR__ . '/TestCase.php';

foreach (glob(__DIR__ . '/Unit/*Test.php') ?: [] as $file) {
    require_once $file;
}

$tests = [
    Tests\Unit\ValidationTest::class,
    Tests\Unit\RepositoryQueryTest::class,
    Tests\Unit\PaymentStatusTest::class,
    Tests\Unit\TransactionStatusTransitionTest::class,
    Tests\Unit\CompletionPaymentTest::class,
    Tests\Unit\TransactionFoundationHardeningTest::class,
    Tests\Unit\CoreHardeningTest::class,
    Tests\Unit\HealthRouteTest::class,
    Tests\Unit\AuthUsersCarsHardeningTest::class,
    Tests\Unit\ImagesHardeningTest::class,
    Tests\Unit\InspectionHardeningTest::class,
    Tests\Unit\AffiliateFoundationHardeningTest::class,
    Tests\Unit\AffiliateCommissionVoidTest::class,
    Tests\Unit\AffiliateSettlementProofRequiredTest::class,
    Tests\Unit\CommissionPayoutDeadlineTest::class,
    Tests\Unit\ProjectStabilizationTest::class,
    Tests\Unit\EnvironmentReadinessTest::class,
    Tests\Unit\MidtransEnvironmentConfigTest::class,
    Tests\Unit\MidtransCallbackEndpointTest::class,
    Tests\Unit\DesignStudioV2DraftTest::class,
    Tests\Unit\FavoritesTest::class,
    Tests\Unit\ShowroomRegistrationTest::class,
    Tests\Unit\BookingFeeAndReturnTest::class,
    Tests\Unit\FrontendAssetVersioningTest::class,
    Tests\Unit\AuthCookieTest::class,
    Tests\Unit\RoleLabelTest::class,
    Tests\Unit\ThemeBootstrapTest::class,
    Tests\Unit\RoleLoginAccessTest::class,
    Tests\Unit\ModalFooterTest::class,
    Tests\Unit\TailwindBuildTest::class,
    Tests\Unit\JsBundleTest::class,
    Tests\Unit\ManualTransferPaymentTest::class,
    Tests\Unit\ShowroomMultiBranchTest::class,
    Tests\Unit\StaffAccessTest::class,
    Tests\Unit\AutoSuspendOverdueTest::class,
    Tests\Unit\CustomDomainTest::class,
    Tests\Unit\CustomDomainRdapTest::class,
    Tests\Unit\ShowroomInspectionMasterTest::class,
    Tests\Unit\OfflineBookingPaymentTest::class,
    Tests\Unit\TaskStatusSeparationTest::class,
    Tests\Unit\TransactionPaymentModePolicyTest::class,
    Tests\Unit\ShowroomRegistrationEmailTest::class,
    Tests\Unit\PaymentEmailTest::class,
    Tests\Unit\SubscriptionMidtransCallbackIdempotencyTest::class,
    Tests\Unit\EmailReservedAddressTest::class,
    Tests\Unit\CarBodyTypeFilterTest::class,
    Tests\Unit\CarFuelTypeTest::class,
    Tests\Unit\CarPriceRulesTest::class,
    Tests\Unit\ContactNumberTest::class,
    Tests\Unit\PublicShowroomVisibilityTest::class,
    Tests\Unit\ShowroomHeaderColorTest::class,
    Tests\Unit\ShowroomSocialLinksTest::class,
    Tests\Unit\TransactionSummaryTest::class,
    Tests\Unit\DashboardStatsTest::class,
    Tests\Unit\AffiliateDashboardStatsTest::class,
    Tests\Unit\AffiliateSalesReportTest::class,
    Tests\Unit\AffiliateClickReportTest::class,
    Tests\Unit\AffiliateFlowReportTest::class,
    Tests\Unit\AffiliateMarketingSummaryTest::class,
    Tests\Unit\ProfileAvatarTest::class,
    Tests\Unit\PublicCarExposureTest::class,
    Tests\Unit\BuyerLoginSecurityTest::class,
    Tests\Unit\SellerGoogleLoginTest::class,
    Tests\Unit\MarketingGoogleLoginTest::class,
    Tests\Unit\PartnerGoogleSignupTest::class,
    Tests\Unit\PartnerReferralTest::class,
    Tests\Unit\PartnerCommissionTest::class,
    Tests\Unit\PartnerAccountTest::class,
    Tests\Unit\PartnerAdminTest::class,
    Tests\Unit\PartnerToolsTest::class,
    Tests\Unit\AffiliateReferralCodePerShowroomTest::class,
    Tests\Unit\AffiliateChatToShowroomTest::class,
    Tests\Unit\EmailVerificationTest::class,
    Tests\Unit\PasswordResetTest::class,
    Tests\Unit\RegistrationEmailVerificationTest::class,
    Tests\Unit\CustomerContactTest::class,
    Tests\Unit\MarketingAccountSessionTest::class,
    Tests\Unit\AffiliateMainShowroomTest::class,
    Tests\Unit\BillingCycleTest::class,
    Tests\Unit\PlanFirstPaymentDiscountTest::class,
    Tests\Unit\PlanBillingOptionsTest::class,
    Tests\Unit\PricingPlanMasterTest::class,
    Tests\Unit\PlanRenewalOptionsTest::class,
    Tests\Unit\MarketingLimitTest::class,
    Tests\Unit\AffiliateApplicationTest::class,
    Tests\Unit\AffiliateBankAccountTest::class,
    Tests\Unit\ShowroomMenuLabelTest::class,
    Tests\Unit\ShowroomWaGatewayTest::class,
    Tests\Unit\ShowroomWaNotificationTest::class,
    Tests\Unit\WebConfigShareMetaTest::class,
    Tests\Unit\TaskCatalogRequests20261228Test::class,
    Tests\Unit\PlanCustomDomainTest::class,
    Tests\Unit\SubscriptionPaymentMethodSwitchTest::class,
    Tests\Unit\SubscriptionQrisPaymentTest::class,
    Tests\Unit\ShortCodeAndPasswordRulesTest::class,
    Tests\Unit\SellerRegistrationGateTest::class,
    Tests\Unit\ShowroomAddonTest::class,
    Tests\Unit\ShowroomLimitEnforcementTest::class,
    Tests\Unit\PaymentInstructionEmailTest::class,
    Tests\Unit\MidtransMandiriBillTest::class,
    Tests\Unit\RegistrationSlugReleaseTest::class,
    Tests\Unit\ModulePreloadHintsTest::class,
    Tests\Unit\CarPhotoVariantServiceTest::class,
    Tests\Unit\CarShareMetadataTest::class,
    Tests\Unit\WebpUploadTest::class,
    Tests\Unit\ShowroomSliderTest::class,
    Tests\Unit\InspectionUploadTest::class,
    Tests\Unit\DealerVisitTest::class,
    Tests\Unit\TransactionDealerVisitStepTest::class,
];

$passed = 0;
$failed = 0;

foreach ($tests as $testClass) {
    try {
        (new $testClass())->run();
        $passed++;
        echo '[PASS] ' . $testClass . PHP_EOL;
    } catch (Throwable $exception) {
        $failed++;
        echo '[FAIL] ' . $testClass . ': ' . $exception->getMessage() . PHP_EOL;
    }
}

echo PHP_EOL . sprintf('Tests: %d passed, %d failed.', $passed, $failed) . PHP_EOL;

exit($failed > 0 ? 1 : 0);
