<?php
/**
 * App page template (home, video library, wrapped WordPress pages): mounts the Justmeben React app.
 * Selected by the `template_include` filter in functions.php.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$jmb_uri    = get_stylesheet_directory_uri();
$jmb_assets = jmb_app_assets();
$jmb_page   = jmb_app_page();
$jmb_config = array(
	'restUrl'     => esc_url_raw( rest_url() ),
	'siteUrl'     => esc_url_raw( home_url( '/' ) ),
	'initialPage' => $jmb_page,
	'chatbot'     => (bool) apply_filters( 'jmb_enable_chatbot', '' !== jmb_chatbot_key() ),
);
if ( 'wp-content' === $jmb_page ) {
	$jmb_config['pageTitle'] = wp_strip_all_tags( get_the_title( get_queried_object_id() ) );
}
if ( 'blog-detail' === $jmb_page ) {
	$jmb_config['initialSlug'] = get_post_field( 'post_name', get_queried_object_id() );
}
$jmb_posts  = in_array( $jmb_page, array( 'home', 'blog' ), true )
	? get_posts(
		array(
			'numberposts' => 12,
			'post_status' => 'publish',
		)
	)
	: array();
$jmb_videos = 'intelligent-advice' === $jmb_page ? jmb_get_intelligent_advice_videos( 300 ) : array();

?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<?php if ( ! current_theme_supports( 'title-tag' ) ) : ?>
	<title><?php echo esc_html( wp_get_document_title() ); ?></title>
	<?php endif; ?>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet" />
	<?php wp_head(); ?>
	<?php foreach ( $jmb_assets['css'] as $jmb_css ) : ?>
	<link rel="stylesheet" href="<?php echo esc_url( $jmb_uri . $jmb_css ); ?>" />
	<?php endforeach; ?>
</head>
<body class="bg-[#FAF9F6] text-[#121316] antialiased selection:bg-[#2596be] selection:text-white font-['Plus_Jakarta_Sans',sans-serif]">
	<div id="root"></div>
	<?php if ( 'wp-content' === $jmb_page ) : ?>
	<?php // The page content, rendered by WordPress. The app picks it up and lays it out (WpContentPage). ?>
	<div id="jmb-wp-content" class="jmb-wp-content" style="visibility:hidden;position:absolute;left:0;right:0;top:0;max-width:760px;margin:0 auto;">
		<?php
		while ( have_posts() ) {
			the_post();
			the_content();
		}
		?>
	</div>
	<noscript><style>#jmb-wp-content{visibility:visible!important;position:static!important}</style></noscript>
	<?php endif; ?>
	<noscript>
		<main>
			<h1><?php bloginfo( 'name' ); ?></h1>
			<p><?php bloginfo( 'description' ); ?></p>
			<?php if ( $jmb_posts ) : ?>
			<ul>
				<?php foreach ( $jmb_posts as $jmb_post ) : ?>
				<li><a href="<?php echo esc_url( get_permalink( $jmb_post ) ); ?>"><?php echo esc_html( get_the_title( $jmb_post ) ); ?></a></li>
				<?php endforeach; ?>
			</ul>
			<?php endif; ?>
			<?php if ( 'blog-detail' === $jmb_page && have_posts() ) : the_post(); ?>
			<article><h1><?php the_title(); ?></h1><?php the_content(); ?></article>
			<?php endif; ?>
			<?php if ( $jmb_videos ) : ?>
			<ul>
				<?php foreach ( $jmb_videos as $jmb_video ) : ?>
				<li><a href="<?php echo esc_url( $jmb_video['src'] ); ?>"><?php echo esc_html( $jmb_video['title'] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
			<?php endif; ?>
		</main>
	</noscript>
	<?php
	// The parent theme prints markup in wp_footer (side panel, search popup) that would show
	// up unstyled under the app: keep scripts (including the cookie banner template the
	// consent plugin needs), cookie-plugin styles and, for wrapped WordPress pages, the late
	// stylesheets of their widgets.
	ob_start();
	wp_footer();
	$jmb_footer = ob_get_clean();
	if ( preg_match_all( '#<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<link\b[^>]*>#is', $jmb_footer, $jmb_footer_tags ) ) {
		foreach ( $jmb_footer_tags[0] as $jmb_tag ) {
			$jmb_is_script = 0 === stripos( $jmb_tag, '<script' );
			$jmb_is_cookie = (bool) preg_match( '#(cookie-law-info|cky)#i', $jmb_tag );
			if ( $jmb_is_script || $jmb_is_cookie || 'wp-content' === $jmb_page ) {
				echo $jmb_tag . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			}
		}
	}
	?>
	<script>window.JMB_WP = <?php echo wp_json_encode( $jmb_config ); ?>;</script>
	<?php // No cache-busting query here: file names are hashed, and lazy chunks import this exact URL. ?>
	<script type="module" src="<?php echo esc_url( $jmb_uri . $jmb_assets['js'] ); ?>"></script>
</body>
</html>
