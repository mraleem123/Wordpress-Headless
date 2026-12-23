<?php
$settings = get_option('simple_jwt_login_settings', []);
if (!is_array($settings)) $settings = [];
$settings['_schema_version'] = 3;
$code = wp_generate_password(40, true, true);
$settings['general'] = [
    'route_namespace' => 'simple-jwt-login/v1',
];
$settings['auth_codes'] = [
    'key' => 'AUTH_KEY',
    'codes' => [
        ['code' => $code, 'role' => 'subscriber', 'expiration_date' => ''],
    ],
];
$settings['register'] = [
    'enabled' => '1',
    'new_user_profile' => 'subscriber',
    'ip_whitelist' => '',
    'domain_whitelist' => '',
    'auth_code' => '1',
];
$settings['authorization'] = [
    'enabled' => '1',
    'auth_code' => '1',
    'ttl' => 60,
    'refresh_ttl' => 120,
    'refresh_token_enabled' => '1',
    'refresh_token_key' => wp_generate_password(40, false, true),
    'validate_token_enabled' => '1',
    'revoke_token_enabled' => '1',
];
update_option('simple_jwt_login_settings', wp_json_encode($settings));

$gateway = get_option('woocommerce_wildfolk_fake_settings', []);
$gateway['enabled'] = 'yes';
$gateway['title'] = 'Wildfolk Test Card';
$gateway['description'] = 'Use fake details for local testing.';
update_option('woocommerce_wildfolk_fake_settings', $gateway);
update_option('woocommerce_default_gateway', 'wildfolk_fake');

$env_path = 'C:\\Users\\PREDATOR\\Desktop\\nextjs-headless\\next-app\\.env.local';
$env = "NEXT_PUBLIC_WP_URL=https://dull-waves-invite-cffb.loca.lt\nWP_URL=https://dull-waves-invite-cffb.loca.lt\nNEXT_PUBLIC_JWT_AUTH_KEY=AUTH_KEY\nNEXT_PUBLIC_JWT_AUTH_CODE=" . $code . "\n";
file_put_contents($env_path, $env);
WP_CLI::line('Configured JWT auth code protection and local fake gateway.');
