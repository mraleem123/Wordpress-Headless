<?php
$animals = [
    'Koala' => ['48', 'A quiet canopy walk with a wildlife guide and protected koala lookout.'],
    'Fox' => ['42', 'An intimate dusk trail through restored woodland and grassland habitat.'],
    'Rabbit' => ['36', 'A gentle field journey to meet our free-roaming rabbit residents.'],
];

foreach ($animals as $animal => $details) {
    $slug = strtolower($animal);
    $existing = get_posts(['post_type' => 'product', 'name' => $slug . '-experience', 'post_status' => 'any', 'numberposts' => 1]);
    if ($existing) {
        $product_id = $existing[0]->ID;
    } else {
        $product_id = wp_insert_post([
            'post_title' => $animal . ' Experience',
            'post_name' => $slug . '-experience',
            'post_type' => 'product',
            'post_status' => 'publish',
            'post_content' => $details[1],
        ]);
    }
    if (!$product_id || is_wp_error($product_id)) continue;

    update_post_meta($product_id, '_regular_price', $details[0]);
    update_post_meta($product_id, '_price', $details[0]);
    update_post_meta($product_id, '_sku', 'WILDFOLK-' . strtoupper($slug));
    update_post_meta($product_id, '_virtual', 'yes');
    update_post_meta($product_id, '_downloadable', 'no');
    update_post_meta($product_id, '_stock_status', 'instock');
    wp_set_object_terms($product_id, 'simple', 'product_type');

    $image_ids = [];
    for ($i = 1; $i <= 3; $i++) {
        $source = 'C:\\Users\\PREDATOR\\Desktop\\nextjs-headless\\images\\' . $slug . '-' . $i . '.jpg';
        if (!file_exists($source)) continue;
        $tmp = wp_tempnam(basename($source));
        copy($source, $tmp);
        $attachment_id = media_handle_sideload([
            'name' => $slug . '-' . $i . '.jpg',
            'tmp_name' => $tmp,
        ], $product_id);
        if (!is_wp_error($attachment_id)) $image_ids[] = $attachment_id;
    }
    if ($image_ids) {
        set_post_thumbnail($product_id, $image_ids[0]);
        update_post_meta($product_id, '_product_image_gallery', implode(',', array_slice($image_ids, 1)));
    }
    WP_CLI::line('Created ' . $animal . ' Experience: ' . $product_id);
}
