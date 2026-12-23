<?php

declare(strict_types=1);

namespace App\Modules\Sliders\Services;

class SliderTemplateRegistry
{
    public const TEMPLATES = [
        'elegant_gradient',
        'glassmorphism',
        'minimal_product',
        'full_image',
        // Desain bentuk slider showroom (ui/composites/sliderBanner.js).
        'shape_triangle',
        'shape_circle',
        'shape_slant',
        'shape_arch',
        'shape_wave',
    ];

    public const POSITIONS = [
        'landing_hero',
        'buyer_home',
        'public_home',
    ];

    public const ANIMATIONS = [
        'fade',
        'slide',
        'zoom',
        'rise',
        'none',
    ];
}
