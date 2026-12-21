<?php
/**
 * Plugin Name: WeTrailApp Bridge (דפי נחיתה ↔ אפליקציית WeTrail)
 * Description: מוסיף סימון V בכל דף נחיתה ב-WordPress כדי להציג אותו אוטומטית באפליקציית WeTrailApp (אירועים לא בשגרה ושישיטרייל).
 * Version: 1.0.0
 * Author: WeTrail Running Club
 */

if (!defined('ABSPATH')) exit;

// 1. Register Meta Box on Pages & Elementor Landing Pages
add_action('add_meta_boxes', function () {
    $post_types = ['page', 'e-landing-page'];
    foreach ($post_types as $pt) {
        add_meta_box(
            'wetrail_app_sync_box',
            '🏔️ שפה משותפת · WeTrailApp',
            'wetrail_render_app_sync_box',
            $pt,
            'side',
            'high'
        );
    }
});

function wetrail_render_app_sync_box($post) {
    wp_nonce_field('wetrail_app_sync_save', 'wetrail_app_sync_nonce');
    $show_in_app = get_post_meta($post->ID, '_wetrail_show_in_app', true);
    $kind = get_post_meta($post->ID, '_wetrail_event_kind', true) ?: 'premium_event';
    $starts_at = get_post_meta($post->ID, '_wetrail_starts_at', true);
    $price_reg = get_post_meta($post->ID, '_wetrail_price_regular', true);
    $price_mem = get_post_meta($post->ID, '_wetrail_price_member', true);
    $gifts = get_post_meta($post->ID, '_wetrail_shishi_gifts', true);
    $featured = get_post_meta($post->ID, '_wetrail_featured', true);
    ?>
    <div dir="rtl" style="font-size:13px;line-height:1.5;">
        <p>
            <label style="font-weight:bold;color:#110840;">
                <input type="checkbox" name="wetrail_show_in_app" value="1" <?php checked($show_in_app, '1'); ?> />
                הצג דף נחיתה זה באפליקציית WeTrailApp
            </label>
        </p>
        <p>
            <label><strong>סוג האירוע:</strong></label><br/>
            <select name="wetrail_event_kind" style="width:100%;">
                <option value="premium_event" <?php selected($kind, 'premium_event'); ?>>אירוע לא בשגרה / פרימיום</option>
                <option value="shishitrail" <?php selected($kind, 'shishitrail'); ?>>שישיטרייל</option>
            </select>
        </p>
        <p>
            <label><strong>תאריך ושעת האירוע:</strong></label><br/>
            <input type="datetime-local" name="wetrail_starts_at" value="<?php echo esc_attr($starts_at); ?>" style="width:100%;direction:ltr;" />
        </p>
        <p>
            <label><strong>מחיר רגיל (₪):</strong></label>
            <input type="number" name="wetrail_price_regular" value="<?php echo esc_attr($price_reg); ?>" style="width:100%;" />
        </p>
        <p>
            <label><strong>מחיר מנוי (₪):</strong></label>
            <input type="number" name="wetrail_price_member" value="<?php echo esc_attr($price_mem); ?>" style="width:100%;" />
        </p>
        <p>
            <label><strong>מתנות שישיטרייל ברכישה:</strong></label>
            <input type="number" name="wetrail_shishi_gifts" min="0" max="50" value="<?php echo esc_attr($gifts !== '' ? $gifts : '5'); ?>" style="width:100%;" />
        </p>
        <p>
            <label>
                <input type="checkbox" name="wetrail_featured" value="1" <?php checked($featured, '1'); ?> />
                ⭐ הדגש בצבע בולט בראש עמוד "מידע כללי"
            </label>
        </p>
        <p style="font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;">
            כתובת Webhook לטופס הרישום בדף:<br/>
            <code dir="ltr" style="font-size:10px;word-break:break-all;">https://we-trail-app.vercel.app/api/event-registration</code>
        </p>
    </div>
    <?php
}

// 2. Save meta & push update automatically to WeTrailApp
add_action('save_post', function ($post_id) {
    if (!isset($_POST['wetrail_app_sync_nonce']) || !wp_verify_nonce($_POST['wetrail_app_sync_nonce'], 'wetrail_app_sync_save')) {
        return;
    }
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (!current_user_can('edit_post', $post_id)) return;

    $show_in_app = isset($_POST['wetrail_show_in_app']) ? '1' : '0';
    $kind = sanitize_text_field($_POST['wetrail_event_kind'] ?? 'premium_event');
    $starts_at = sanitize_text_field($_POST['wetrail_starts_at'] ?? '');
    $price_reg = sanitize_text_field($_POST['wetrail_price_regular'] ?? '');
    $price_mem = sanitize_text_field($_POST['wetrail_price_member'] ?? '');
    $gifts = sanitize_text_field($_POST['wetrail_shishi_gifts'] ?? '0');
    $featured = isset($_POST['wetrail_featured']) ? '1' : '0';

    update_post_meta($post_id, '_wetrail_show_in_app', $show_in_app);
    update_post_meta($post_id, '_wetrail_event_kind', $kind);
    update_post_meta($post_id, '_wetrail_starts_at', $starts_at);
    update_post_meta($post_id, '_wetrail_price_regular', $price_reg);
    update_post_meta($post_id, '_wetrail_price_member', $price_mem);
    update_post_meta($post_id, '_wetrail_shishi_gifts', $gifts);
    update_post_meta($post_id, '_wetrail_featured', $featured);

    $post = get_post($post_id);
    if (!$post || $post->post_status !== 'publish') return;

    $secret = get_option('wetrail_sync_secret', '');
    $cover_url = get_the_post_thumbnail_url($post_id, 'large') ?: '';
    $excerpt = has_excerpt($post_id)
        ? wp_strip_all_tags(get_the_excerpt($post_id))
        : wp_trim_words(wp_strip_all_tags($post->post_content), 28);

    $iso_start = $starts_at ? gmdate('c', strtotime($starts_at)) : gmdate('c', time() + 7 * 86400);

    wp_remote_post('https://we-trail-app.vercel.app/api/sync-landing-page', [
        'timeout' => 8,
        'headers' => [
            'Content-Type' => 'application/json',
            'X-WeTrail-Secret' => $secret,
        ],
        'body' => wp_json_encode([
            'show_in_app' => $show_in_app === '1',
            'kind' => $kind,
            'title' => get_the_title($post_id),
            'description' => $excerpt,
            'cover_image_url' => $cover_url,
            'landing_url' => get_permalink($post_id),
            'starts_at' => $iso_start,
            'price_regular' => $price_reg ? floatval($price_reg) : null,
            'price_member' => $price_mem ? floatval($price_mem) : null,
            'grants_shishitrail_count' => intval($gifts),
            'featured' => $featured === '1',
        ]),
    ]);
});

// 3. Tiny Settings page in WordPress (הגדרות -> WeTrailApp)
add_action('admin_menu', function () {
    add_options_page('חיבור WeTrailApp', 'WeTrailApp', 'manage_options', 'wetrail-app-bridge', function () {
        if (isset($_POST['wetrail_sync_secret_save']) && check_admin_referer('wetrail_settings_save')) {
            update_option('wetrail_sync_secret', sanitize_text_field($_POST['wetrail_sync_secret'] ?? ''));
            echo '<div class="updated"><p>הגדרות WeTrailApp נשמרו בהצלחה!</p></div>';
        }
        $secret = get_option('wetrail_sync_secret', '');
        ?>
        <div class="wrap" dir="rtl">
            <h1>חיבור אתר WordPress ↔ אפליקציית WeTrailApp</h1>
            <form method="post">
                <?php wp_nonce_field('wetrail_settings_save'); ?>
                <table class="form-table">
                    <tr>
                        <th>מפתח אבטחה לסנכרון (WETRAIL_SYNC_SECRET)</th>
                        <td><input type="text" name="wetrail_sync_secret" value="<?php echo esc_attr($secret); ?>" class="regular-text" dir="ltr" /></td>
                    </tr>
                    <tr>
                        <th>Webhook לטופסי רישום בדפי נחיתה</th>
                        <td><code dir="ltr">https://we-trail-app.vercel.app/api/event-registration</code><br/><small>להדביק בהגדרת Webhook של Elementor Forms / Fluent Forms / CF7.</small></td>
                    </tr>
                </table>
                <p><button type="submit" name="wetrail_sync_secret_save" class="button button-primary">שמירה</button></p>
            </form>
        </div>
        <?php
    });
});
