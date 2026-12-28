<?php

declare(strict_types=1);

namespace App\Modules\Tasks\Repositories;

use App\Modules\Tasks\Support\TaskCatalog;
use PDO;

class TaskRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function ensureFirstTask(): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO tasks
                (task_key, title, description, status, work_status, requested_by_user_id, completed_by_user_id,
                 completed_at, created_at, updated_at, deleted_at)
             VALUES
                (:task_key, :title, :description, :status, :work_status, NULL, NULL, NULL, :created_at, NULL, NULL)
             ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                description = VALUES(description)'
        );
        foreach ($this->taskCatalog() as $task) {
            $task['work_status'] ??= 'pending';
            $stmt->execute($task);
        }
    }

    private function taskCatalog(): array
    {
        return [
            [
                'task_key' => TaskCatalog::FIRST_TASK_KEY,
                'title' => TaskCatalog::FIRST_TASK_TITLE,
                'description' => TaskCatalog::FIRST_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-01 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_INSPECTION_MASTER_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_INSPECTION_MASTER_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_INSPECTION_MASTER_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-08 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::NOTIFICATION_PANEL_DENSITY_TASK_KEY,
                'title' => TaskCatalog::NOTIFICATION_PANEL_DENSITY_TASK_TITLE,
                'description' => TaskCatalog::NOTIFICATION_PANEL_DENSITY_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::BUYER_DESKTOP_USER_NAME_TASK_KEY,
                'title' => TaskCatalog::BUYER_DESKTOP_USER_NAME_TASK_TITLE,
                'description' => TaskCatalog::BUYER_DESKTOP_USER_NAME_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_LOCATION_REGENCIES_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_LOCATION_REGENCIES_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_LOCATION_REGENCIES_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_LOCATION_POPULATE_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_LOCATION_POPULATE_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_LOCATION_POPULATE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_MODAL_UI_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_MODAL_UI_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_MODAL_UI_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_POPULATE_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_POPULATE_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_POPULATE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SLIDER_ARCHIVE_BUG_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SLIDER_ARCHIVE_BUG_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SLIDER_ARCHIVE_BUG_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-18 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_KEY,
                'title' => TaskCatalog::ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_MODELS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_MODELS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_MODELS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_PAYMENT_LABELS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_PAYMENT_LABELS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_PAYMENT_LABELS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_PAYMENT_BANK_ICONS_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_PAYMENT_BANK_ICONS_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_PAYMENT_BANK_ICONS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_INSPECTION_SUMMARY_DRAFT_TASK_KEY,
                'title' => TaskCatalog::SELLER_INSPECTION_SUMMARY_DRAFT_TASK_TITLE,
                'description' => TaskCatalog::SELLER_INSPECTION_SUMMARY_DRAFT_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_KEY,
                'title' => TaskCatalog::INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_TITLE,
                'description' => TaskCatalog::INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_INSPECTION_SUMMARY_REOPEN_TASK_KEY,
                'title' => TaskCatalog::SELLER_INSPECTION_SUMMARY_REOPEN_TASK_TITLE,
                'description' => TaskCatalog::SELLER_INSPECTION_SUMMARY_REOPEN_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_AFFILIATE_DETAIL_CLOSE_TASK_KEY,
                'title' => TaskCatalog::SELLER_AFFILIATE_DETAIL_CLOSE_TASK_TITLE,
                'description' => TaskCatalog::SELLER_AFFILIATE_DETAIL_CLOSE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_KEY,
                'title' => TaskCatalog::SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_TITLE,
                'description' => TaskCatalog::SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::MAIN_LANDING_HEADER_FLASH_TASK_KEY,
                'title' => TaskCatalog::MAIN_LANDING_HEADER_FLASH_TASK_TITLE,
                'description' => TaskCatalog::MAIN_LANDING_HEADER_FLASH_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-19 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::MAIN_DOMAIN_TAB_TITLE_TASK_KEY,
                'title' => TaskCatalog::MAIN_DOMAIN_TAB_TITLE_TASK_TITLE,
                'description' => TaskCatalog::MAIN_DOMAIN_TAB_TITLE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_KEY,
                'title' => TaskCatalog::SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_KEY,
                'title' => TaskCatalog::SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_KEY,
                'title' => TaskCatalog::SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_TITLE,
                'description' => TaskCatalog::SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CARS_YEAR_ONLY_TASK_KEY,
                'title' => TaskCatalog::SELLER_CARS_YEAR_ONLY_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CARS_YEAR_ONLY_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_KEY,
                'title' => TaskCatalog::SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_TITLE,
                'description' => TaskCatalog::SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_KEY,
                'title' => TaskCatalog::SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_TITLE,
                'description' => TaskCatalog::SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_KEY,
                'title' => TaskCatalog::SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_KEY,
                'title' => TaskCatalog::SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_TITLE,
                'description' => TaskCatalog::SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_KEY,
                'title' => TaskCatalog::CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_TITLE,
                'description' => TaskCatalog::CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_KEY,
                'title' => TaskCatalog::SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_TITLE,
                'description' => TaskCatalog::SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_KEY,
                'title' => TaskCatalog::SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_TITLE,
                'description' => TaskCatalog::SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_KEY,
                'title' => TaskCatalog::LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_TITLE,
                'description' => TaskCatalog::LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::LANDING_ACTIVE_PACKAGE_PRICING_TASK_KEY,
                'title' => TaskCatalog::LANDING_ACTIVE_PACKAGE_PRICING_TASK_TITLE,
                'description' => TaskCatalog::LANDING_ACTIVE_PACKAGE_PRICING_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::LANDING_SIGNUP_HEADER_FLASH_TASK_KEY,
                'title' => TaskCatalog::LANDING_SIGNUP_HEADER_FLASH_TASK_TITLE,
                'description' => TaskCatalog::LANDING_SIGNUP_HEADER_FLASH_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_KEY,
                'title' => TaskCatalog::GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_TITLE,
                'description' => TaskCatalog::GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_KEY,
                'title' => TaskCatalog::BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_TITLE,
                'description' => TaskCatalog::BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_KEY,
                'title' => TaskCatalog::BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_TITLE,
                'description' => TaskCatalog::BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_KEY,
                'title' => TaskCatalog::BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_TITLE,
                'description' => TaskCatalog::BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_KEY,
                'title' => TaskCatalog::BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_TITLE,
                'description' => TaskCatalog::BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-20 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_WEB_CONFIGURATION_MENU_TASK_KEY,
                'title' => TaskCatalog::ADMIN_WEB_CONFIGURATION_MENU_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_WEB_CONFIGURATION_MENU_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-21 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CARS_LATEST_LOCATION_MASTER_TASK_KEY,
                'title' => TaskCatalog::SELLER_CARS_LATEST_LOCATION_MASTER_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CARS_LATEST_LOCATION_MASTER_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_KEY,
                'title' => TaskCatalog::TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_TITLE,
                'description' => TaskCatalog::TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_KEY,
                'title' => TaskCatalog::SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_TITLE,
                'description' => TaskCatalog::SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_KEY,
                'title' => TaskCatalog::PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_TITLE,
                'description' => TaskCatalog::PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_KEY,
                'title' => TaskCatalog::TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_TITLE,
                'description' => TaskCatalog::TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_KEY,
                'title' => TaskCatalog::PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_TITLE,
                'description' => TaskCatalog::PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-10-23 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-08 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_KEY,
                'title' => TaskCatalog::ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-08 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-08 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_KEY,
                'title' => TaskCatalog::SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_TITLE,
                'description' => TaskCatalog::SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-08 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SHOWROOM_FILTERS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SHOWROOM_FILTERS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SHOWROOM_FILTERS_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::TASKS_SPAN_OPEN_BUG_TASK_KEY,
                'title' => TaskCatalog::TASKS_SPAN_OPEN_BUG_TASK_TITLE,
                'description' => TaskCatalog::TASKS_SPAN_OPEN_BUG_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_KEY,
                'title' => TaskCatalog::ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_CARS_BOOKING_FEE_EDIT_TASK_KEY,
                'title' => TaskCatalog::ADMIN_CARS_BOOKING_FEE_EDIT_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_CARS_BOOKING_FEE_EDIT_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-13 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_KEY,
                'title' => TaskCatalog::SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_TITLE,
                'description' => TaskCatalog::SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-15 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_KEY,
                'title' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-15 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_KEY,
                'title' => TaskCatalog::ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-15 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::CAR_IMAGES_COVER_BUTTON_TASK_KEY,
                'title' => TaskCatalog::CAR_IMAGES_COVER_BUTTON_TASK_TITLE,
                'description' => TaskCatalog::CAR_IMAGES_COVER_BUTTON_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-16 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_KEY,
                'title' => TaskCatalog::ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-11-16 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_KEY,
                'title' => TaskCatalog::ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_TITLE,
                'description' => TaskCatalog::ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_DESCRIPTION,
                'status' => 'open',
                'created_at' => '2026-11-16 00:00:00',
            ],
            [
                'task_key' => TaskCatalog::SELLER_CARS_BRAND_SEARCH_TASK_KEY,
                'title' => TaskCatalog::SELLER_CARS_BRAND_SEARCH_TASK_TITLE,
                'description' => TaskCatalog::SELLER_CARS_BRAND_SEARCH_TASK_DESCRIPTION,
                'status' => 'open',
                'work_status' => 'done',
                'created_at' => '2026-11-16 00:00:00',
            ],
            ...array_map(static fn (array $task): array => [
                'task_key' => $task[0],
                'title' => $task[1],
                'description' => $task[2],
                'status' => 'open',
                'created_at' => '2026-12-28 00:00:00',
            ] + (isset($task[3]) ? ['work_status' => $task[3]] : []), TaskCatalog::REQUESTS_2026_12_28),
        ];
    }

    public function listAll(): array
    {
        return $this->listByArchiveState(false);
    }

    public function listArchived(): array
    {
        return $this->listByArchiveState(true);
    }

    private function listByArchiveState(bool $archived): array
    {
        $archiveCondition = $archived ? 't.deleted_at IS NOT NULL' : 't.deleted_at IS NULL';
        $stmt = $this->pdo->query(
            'SELECT t.id, t.task_key, t.title, t.description, t.status, t.work_status,
                    t.requested_by_user_id, requested.name AS requested_by_name,
                    t.completed_by_user_id, completed.name AS completed_by_name,
                    t.completed_at, t.created_at, t.updated_at, t.deleted_at
             FROM tasks t
             LEFT JOIN users requested ON requested.id = t.requested_by_user_id
             LEFT JOIN users completed ON completed.id = t.completed_by_user_id
             WHERE ' . $archiveCondition . '
             ORDER BY CASE WHEN t.status = \'open\' THEN 0 ELSE 1 END,
                      t.created_at ASC, t.id ASC'
        );

        return $stmt->fetchAll() ?: [];
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT t.id, t.task_key, t.title, t.description, t.status, t.work_status,
                    t.requested_by_user_id, requested.name AS requested_by_name,
                    t.completed_by_user_id, completed.name AS completed_by_name,
                    t.completed_at, t.created_at, t.updated_at, t.deleted_at
             FROM tasks t
             LEFT JOIN users requested ON requested.id = t.requested_by_user_id
             LEFT JOIN users completed ON completed.id = t.completed_by_user_id
             WHERE t.id = :id
             AND t.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $task = $stmt->fetch();

        return $task ?: null;
    }

    public function updateStatus(int $id, string $status, ?int $completedByUserId, ?string $completedAt, string $updatedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE tasks
             SET status = :status,
                 completed_by_user_id = :completed_by_user_id,
                 completed_at = :completed_at,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->bindValue(':status', $status);
        $stmt->bindValue(':completed_by_user_id', $completedByUserId, $completedByUserId === null ? PDO::PARAM_NULL : PDO::PARAM_INT);
        $stmt->bindValue(':completed_at', $completedAt, $completedAt === null ? PDO::PARAM_NULL : PDO::PARAM_STR);
        $stmt->bindValue(':updated_at', $updatedAt);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
    }

    public function updateWorkStatus(int $id, string $workStatus, string $updatedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE tasks
             SET work_status = :work_status,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'work_status' => $workStatus,
            'updated_at' => $updatedAt,
            'id' => $id,
        ]);
    }
}
