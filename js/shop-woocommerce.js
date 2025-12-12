;(function($) {

    'use strict'

    // Quantity Button
    var tf_QuantityButton = function() {        
       
        $('.plus').on('click', function () {
            var $input = $(this).parents('.quantity').find('input[type="number"]');
            var value = parseInt($input.val());
        
            if (value > 0) {
                value = value + 1;
            } 
        
            $input.val(value);
        });
        $('.minus').on('click', function () {
            var $input = $(this).parents('.quantity').find('input[type="number"]');
            var value = parseInt($input.val());
        
            if (value > 1) {
                value = value - 1;
            }
        
            $input.val(value);
        });
        $('button[name="update_cart"]').prop('disabled', false);
        $('button[name="update_cart"]').removeAttr( 'disabled' );
    }

    var tf_AddToCart = function() {
        $(document).on('click', '.btn-add-to-cart .add_to_cart', function(e) {
            var $thisbutton = $(this);
            e.preventDefault();
            var product_id = $thisbutton.data('product_id');

            var data = {
                product_id: product_id
            };

            $(document.body).trigger('adding_to_cart', [$thisbutton, data]);

            $.ajax({
                type: 'post',
                url: wc_add_to_cart_params.wc_ajax_url.replace(
                    '%%endpoint%%',
                    'add_to_cart'
                ),
                data: data,
                beforeSend: function(response) {
                    $thisbutton.removeClass('added').addClass('loading');
                },
                complete: function(response) {
                    $thisbutton.addClass('added').removeClass('loading');
                },
                success: function(response) {
                    tf_ToggleMiniCartType('show');

                    if (response.error & response.product_url) {
                        window.location = response.product_url;
                        return;
                    } else {
                        $(document.body).trigger('added_to_cart', [
                            response.fragments,
                            response.cart_hash
                        ]);
                    }
                }
            });

            return false;
        });
    } 

    var tf_ToggleMiniCart = function() {
        $(document).on('click', 'a.nav-cart-trigger', function(e) {
            e.preventDefault();
            tf_ToggleMiniCartType('show');
        });

        $(document).on('click', '.minicart-close, .minicar-overlay', function(e) {
            tf_ToggleMiniCartType('hide');
        });
    }

    function tf_ToggleMiniCartType(toggle_type){
        var toggle_element = $('.nav-shop-cart, body'),
            toggle_class   = 'active-minicart';

        if(toggle_type == 'show'){
            toggle_element.addClass(toggle_class);
        }
        else if(toggle_type == 'hide'){
            toggle_element.removeClass(toggle_class);
        }
        else{
            toggle_element.toggleClass('active-minicart');
        }
    } 

    var tf_QuickView = function () {
        var qv_modal = $(document).find('#yith-quick-view-modal'),
            qv_overlay = qv_modal.find('.yith-quick-view-overlay'),
            qv_content = qv_modal.find('#yith-quick-view-content'),
            qv_close = qv_modal.find('#yith-quick-view-close'),
            qv_wrapper = qv_modal.find('.yith-wcqv-wrapper'),
            qv_wrapper_w = qv_wrapper.width(),
            qv_wrapper_h = qv_wrapper.height();

        $(document).off('click', '.tf-call-quickview').on('click', '.tf-call-quickview', function (e) {
            e.preventDefault();

            var t = $(this),
                product_id = t.data('product_id'),
                is_blocked = false;

            t.addClass('loading');

            if (typeof yith_qv.loader !== 'undefined') {
                is_blocked = true;
                t.block({
                    message: null,
                    overlayCSS: {
                        background: '#fff url(' + yith_qv.loader + ') no-repeat center',
                        opacity: 0.5,
                        cursor: 'none'
                    }
                });

                if (!qv_modal.hasClass('loading')) {
                    qv_modal.addClass('loading');
                }

                // stop loader
                $(document).trigger('qv_loading');
            }
            ajax_call(t, product_id, is_blocked);
        });

        var ajax_call = function (t, product_id, is_blocked) {
            $.ajax({
                url: yith_qv.ajaxurl,
                data: {
                    action: 'yith_load_product_quick_view',
                    product_id: product_id,
                    lang: yith_qv.lang,
                    context: 'frontend',
                },
                dataType: 'json',
                type: 'POST',
                success: function (data) {
                    qv_content.html(data.html);
                    // Variation Form
                    var form_variation = qv_content.find('.variations_form');
                    form_variation.each(function () {
                        $(this).wc_variation_form();
                        // add Color and Label Integration
                        if (typeof $.fn.yith_wccl !== 'undefined') {
                            $(this).yith_wccl();
                        } else if (typeof $.yith_wccl != 'undefined' && data.prod_attr) {

                            $.yith_wccl(data.prod_attr);
                        }
                    });
                    form_variation.trigger('check_variations');
                    form_variation.trigger('reset_image');

                    if (!qv_modal.hasClass('open')) {
                        qv_modal.removeClass('loading');

                    }
                }

            }).done(function() {
                qv_modal.addClass("open");
                t.removeClass('loading');
                tf_QuantityButton();
            });
        };
    }

    var tf_WishListAdd = function () {
        $(document).on('click', '.yith-wcwl-add-to-wishlist:not(.added) .add_to_wishlist', function (ev) {
            console.log('add wishlist');
            var $this = $(this),
                product_id = $this.data('product-id'),
                el_wrap = $this.closest('.yith-wcwl-add-to-wishlist'),
                data = {
                    action: yith_wcwl_l10n.actions.add_to_wishlist_action,
                    context: 'frontend',
                    add_to_wishlist: product_id
                };

            $this.addClass('loading');
            ev.preventDefault();

            $.ajax({
                type: 'POST',
                url: yith_wcwl_l10n.ajax_url,
                data: data,
                dataType: 'json',
                success: function (response) {
                    el_wrap.addClass('added');
                    $this.removeClass('loading');
                }

            });

            return false;
        });
    }


    $(document).ready(function() {

        

        var mode = localStorage.getItem('mode');
        
        if (mode) 
            $('.products-content ul.products').addClass(mode);

        if (mode === 'list') {
            $('.toggle-products-layout-button.active').removeClass('active');
            $('.toggle-products-list-layout').addClass('active'); 
        } else if (mode === 'grid') {
            $('.toggle-products-layout-button.active').removeClass('active');
            $('.toggle-products-grid-layout').addClass('active'); 
        }
            
            
        $(".toggle-products-list-layout").click(function() {
            $('.toggle-products-layout-button.active').removeClass('active');
            $(this).addClass('active');
            $(".products-content ul.products").addClass("list");
            localStorage.setItem('mode', 'list');
        });

        $(".toggle-products-grid-layout").click(function() {
            $('.toggle-products-layout-button.active').removeClass('active');
            $(this).addClass('active');
            $(".products-content ul.products").removeClass("list");
            localStorage.setItem('mode', 'grid');
        });


    });


    var tf_countdown = function(){
        $('.tf-countdown').each(function(){
            var endDate = $(this).data('date');
            $(this).countdown( endDate, function(event) {
                var start_format = '<div class="countdown-inner">';
                // if(event.offset.days > 0) {  
                    var format_day =  '<div class="countdown-day"><div class="time"><strong>%D</strong></div><div class="text">Days</div></div>';
                    var format_hour = '<div class="countdown-hour"><div class="time"><strong>%H</strong></div><div class="text">Hours</div></div>';
                    var format_min = '<div class="countdown-min"><div class="time"><strong>%M</strong></div><div class="text">Mins</div></div>';
                    var format_sec = '<div class="countdown-sec"><div class="time"><strong>%S</strong></div><div class="text">Secs</div></div>';
                    
                    var end_format = '</div>'; 
                    $(this).html(event.strftime(start_format +  format_day + format_hour + format_min + format_sec + end_format));
                // }
            });
        });
    }

    var Search_Product = function () {
        $(document).on("click", function (e) {
            var clickID = e.target.id;
            if (clickID != "form_search_inner") {
                $("#form_search_inner").find('.result-search-products').hide();
                $("#form_search_inner").find('input.search-field').val('');
            }
        });


        if (the_ajax_script.ajax_search != '1') {
            return;
        }

        var xhr = null,
            searchCache = {},
            $form = $(document.body).find('form.products-search');

        $form.on('keyup', '.search-field', function (e) {
            var valid = false;

            if (typeof e.which == 'undefined') {
                valid = true;
            } else if (typeof e.which == 'number' && e.which > 0) {
                valid = !e.ctrlKey && !e.metaKey && !e.altKey;
            }

            if (!valid) {
                return;
            }

            if (xhr) {
                xhr.abort();
            }

            var $currentForm = $(this).closest('.products-search'),
                $search = $currentForm.find('input.search-field');

            if ($search.val().length < 2) {
                $currentForm.removeClass('searching searched actived found-products found-no-product invalid-length');
            }

            search($currentForm);
        })
        .on('change', '.dropdown_product_cat', function (e) {
            var valid = false;

            if (typeof e.which == 'undefined') {
                valid = true;
            } else if (typeof e.which == 'number' && e.which > 0) {
                valid = !e.ctrlKey && !e.metaKey && !e.altKey;
            }

            if (!valid) {
                return;
            }

            if (xhr) {
                xhr.abort();
            }

            var $currentForm = $(this).closest('.products-search'),
                $search = $currentForm.find('input.search-field');

            if ($search.val().length < 2) {
                $currentForm.removeClass('searching searched actived found-products found-no-product invalid-length');
            }

            search($currentForm);
        })
        .on('focusout', '.search-field', function () {
            var $currentForm = $(this).closest('.products-search'),
                $search = $currentForm.find('input.search-field');
            if ($search.val().length < 2) {
                $currentForm.removeClass('searching searched actived found-products found-no-product invalid-length');
            }
        });


        $(document).on('click', function (e) {
            if (!$form.hasClass('actived')) {
                return;
            }
            var target = e.target;

            if ($(target).closest('.products-search').length < 1) {
                $form.removeClass('searching searched actived found-products found-no-product invalid-length');
            }
        });

        /**
         * Private function for search
         */
        function search($currentForm) {
            var $search = $currentForm.find('input.search-field'),
                $select = $currentForm.find('select option:selected'),
                keyword = $search.val(),
                cat = $select.val(),
                $results = $currentForm.find('.result-search-products');

            var $loading = $currentForm.find('.search-submit');
                
            if (cat === "") {
                cat = 0;
            } 
            else cat = $select.val();

            if (keyword.trim().length < 2) {
                $currentForm.removeClass('searching found-products found-no-product').addClass('invalid-length');
                $results.hide();
                return;
            }
            
            $results.addClass('loading');
            $loading.addClass('loading');
            // $results.show();
            $currentForm.removeClass('found-products found-no-product').addClass('searching');

            var keycat = keyword + cat;

            if (keycat in searchCache) {
                var result = searchCache[keycat];

                $currentForm.removeClass('searching');

                $currentForm.addClass('found-products');

                $results.html(result.products);

                $(document.body).trigger('flat_ajax_search_request_success', [$results]);

                $currentForm.removeClass('invalid-length');

                $currentForm.addClass('searched actived');

                $results.removeClass('loading');
                $loading.removeClass('loading');
                $results.show();
            } else {
                $results.find('li').remove();
                if (typeof wc_add_to_cart_params === 'undefined') {
                    xhr = $.ajax({
                        url: the_ajax_script.ajaxurl,
                        dataType: 'json',
                        method: 'post',
                        data: {
                            action: 'flat_search_products',
                            nonce: the_ajax_script.nonce,
                            term: keyword,
                            cat: cat,
                            search_type: the_ajax_script.search_content_type
                        },
                        success: function (response) {
                            var $products = response.data;

                            searchFormResult($currentForm, $results, $products, keycat);
                             $results.removeClass('loading');
                             $loading.removeClass('loading');
                             $results.show();
                        }
                    });
                } else {
                    var data = {
                            'term': keyword,
                            'nonce': the_ajax_script.nonce,
                            'cat': cat,
                            'search_type': the_ajax_script.search_content_type
                        },
                        ajaxurl = wc_add_to_cart_params.wc_ajax_url.toString().replace('%%endpoint%%', 'flat_search_products');

                    xhr = $.post(
                        ajaxurl,
                        data,
                        function (response) {
                            var $products = response.data;

                            searchFormResult($currentForm, $results, $products, keycat);
                            $results.removeClass('loading');
                            $loading.removeClass('loading');
                            $results.show();
                        }
                    );
                }

            }
            
        }

        function searchFormResult($currentForm, $results, $products, keycat) {

            $currentForm.removeClass('searching');


            $currentForm.addClass('found-products');

            $results.html($products);

            $currentForm.removeClass('invalid-length');

            $(document.body).trigger('flat_ajax_search_request_success', [$results]);

            // Cache
            searchCache[keycat] = {
                found: true,
                products: $products
            };

            $currentForm.addClass('searched actived');
            $currentForm.find('.search-submit').hide();
            $currentForm.find('.clear-input').show();

        }
        $(".clear-input").on("click", function() {
            $(this).hide();
            $(this).closest('form').find(".input-search").val("");
            $(this).closest('form').find('.search-submit').show();  
        });
       
    };


    var FilterProduct = function() {
       
        
        $('.tax-filter-rating').on( 'click',function(event) {
            $('.woocommerce-pagination').css({ display: "none"});
            $('.tax-filter-rating').removeClass('active');
            $(this).addClass('active');
            $('.widget-filter-attribute label').removeClass('active');
            $(this).addClass('active');
            $('.woocommerce-pagination').css({ display: "none"});

            if (event.preventDefault) {
                event.preventDefault();
            } else {
                event.returnValue = false;
            }
            var selecetd_taxonomy = $(this).attr('title');

            var post_page = $(this).data('post');

        //     var name1 = [];
        //     var name = [];
            
        //     var id = [];
        //     var checkboxes = $(this).closest('.sidebar').find('.tax-filter input[type=checkbox]');
        //     checkboxes.each(function() {
                
        //         if ($(this).is(':checked')) {
        //             name1.push($(this).data("name"));
        //             for (const value of name1) {
        //                 if (!name.includes(value)) {
        //                     name.push(value);
        //                 }
        //             }
        //             id.push($(this).data("id"));
        //         } 
        //     console.log(name,id);
        //   });
            // var name = $(this).data('name');
            // var id = $(this).data('id');
            if ($(this).hasClass( "active" )) {
                var star = $(this).data('star');
                var min = $(this).data('min');
                var max = $(this).data('max');
            }
            var star = $('.tax-filter-rating.active').data('star');
            var min = $('.tax-filter-rating.active').data('min');
            var max = $('.tax-filter-rating.active').data('max');
            // var star = $(this).data('star');

            
            // var min = $(this).data('min');
            // var max = $(this).data('max');
            // if(!min) {
            //     var min = $('#price_min').val();
            // } else {
            //     var min = $(this).data('min');
            // }

            // if(!max) {
            //     var max = $('#price_max').val();
            // } else {
            //     var max = $(this).data('max');
            // }

            var price_min = $('#price_min').val();
            var price_max = $('#price_max').val();



            $('.products').addClass('loading');
    
            var data = {
                action: 'filter_posts',
                afp_nonce: the_ajax_script.nonce,
                taxonomy: selecetd_taxonomy,
                post_page: post_page,
                // name:name,
                // id:id,
                star:star,
                min:min,
                max:max,
                price_min:price_min,
                price_max:price_max,
            };
    
            $.ajax({
                type: 'product',
                dataType: 'text',
                method: 'post',
                url: the_ajax_script.ajaxurl,
                data: data,
                success: function( data, textStatus, XMLHttpRequest ) {
                    $('.products').html(data);
                    $('.products').removeClass('loading');
                    productOptions();
                    console.log( textStatus );
                    console.log( XMLHttpRequest );
                },
                error: function( MLHttpRequest, textStatus, errorThrown ) {
                    console.log( MLHttpRequest );
                    console.log( textStatus );
                    console.log( errorThrown );
                    $('.products').html( '<h3>No Product found</h3>' );
                    $('.products').removeClass('loading');  
                }
            })
    
        });
        
        $('.clear-filter').click( function(event) {


            // if (event.preventDefault) {
            //     event.preventDefault();
            // } else {
            //     event.returnValue = false;
            // }
    
            var selecetd_taxonomy = $(this).attr('title');

            var post_page = $(this).data('post');
            $('.tagged-posts,.products').addClass('loading');

    
            var data = {
                action: 'clear_filter_posts',
                afp_nonce: the_ajax_script.nonce,
                post_page: post_page,

            };
    
            $.ajax({
                type: 'product',
                dataType: 'json',
                method: 'post',
                url: the_ajax_script.ajaxurl,
                data: data,
                success: function( data, textStatus, XMLHttpRequest ) {
                    $('.tagged-posts,.products').html( data );
                    $('.tagged-posts,.products').removeClass('loading');
                    console.log( textStatus );
                    console.log( XMLHttpRequest );
                    productOptions();
                },
                error: function( MLHttpRequest, textStatus, errorThrown ) {
                    console.log( MLHttpRequest );
                    console.log( textStatus );
                    console.log( errorThrown );
                    $('.tagged-posts,.products').html( 'No Product found' );
                    $('.tagged-posts,.products').removeClass('loading');       
                }
            })
    
        });

       
    }

    $(document).ready(function() {

        var checkboxes = $('.tax-filter input[type=checkbox]');
      
        function filterProducts() {
           
      
          
          $('.woocommerce-pagination').css({ display: "none"});
        //   $('.tax-filter-rating').removeClass('active');
          var name1 = [];
          const name = [];
           
          var id = [];
          checkboxes.each(function() {
            
            if ($(this).is(':checked')) {
                name1.push($(this).data("name"));
                for (const value of name1) {
                    if (!name.includes(value)) {
                        name.push(value);
                    }
                }
                id.push($(this).data("id"));
            }

          });
            var post_page = $(this).data('post');

          $('.products').addClass('loading');
          
            var data = {
                action: 'filter_posts',
                afp_nonce: the_ajax_script.nonce,
                post_page: post_page,
                name:name,
                id:id,
            };

            $.ajax({
                type: 'product',
                dataType: 'text',
                method: 'post',
                url: the_ajax_script.ajaxurl,
                data: data,
                success: function( data, textStatus, XMLHttpRequest ) {
                    $('.products').html(data);
                    $('.products').removeClass('loading');
                    productOptions();
                    console.log( textStatus );
                    console.log( XMLHttpRequest );
                },
                error: function( MLHttpRequest, textStatus, errorThrown ) {
                    console.log( MLHttpRequest );
                    console.log( textStatus );
                    console.log( errorThrown );
                    $('.products').html( '<h3>No Product found</h3>' );
                    $('.products').removeClass('loading');    
                }
            })
        }
      
        checkboxes.on('click', filterProducts);
      });

    var tf_tab_filter = function ($scope) {
        $scope.find('.tf-tabs').each(function () {           
            $(this).find('.tab-filter').click( function(event) {
                

                if (event.preventDefault) {
                    event.preventDefault();
                } else {
                    event.returnValue = false;
                }
        
                var tab_filter = $(this).data('filter');
    
                var post_page = $(this).data('post');
                $('.tf-products-single').addClass('loading');
        
                var data = {
                    action: 'tab_filter_posts',
                    afp_nonce: the_ajax_script.nonce,
                    post_page: post_page,
                    tab_filter: tab_filter,
    
                };
        
                $.ajax({
                    type: 'product',
                    dataType: 'json',
                    method: 'post',
                    url: the_ajax_script.ajaxurl,
                    data: data,
                    success: function( data, textStatus, XMLHttpRequest ) {
                        $('.tf-products-single').html( data );
                        $('.tf-products-single').removeClass('loading');
                        productOptions();
                        console.log( textStatus );
                        console.log( XMLHttpRequest );
                    },
                    error: function( MLHttpRequest, textStatus, errorThrown ) {
                        console.log( MLHttpRequest );
                        console.log( textStatus );
                        console.log( errorThrown );
                        $('.tf-products-single').html( 'No Product found' );
                        $('.tf-products-single').removeClass('loading');  
                    }
                })
        
            });
        });
       
        
    }

    var productOptions = function () { 
        $('.product-option .thumb').on('click', function (e) {

            if ($(this).hasClass('active')) {
                e.preventDefault;
            } else {
                $(this).parent().find(".thumb.active").each(function () {
                    $(this).removeClass('active');
                });
                $(this).addClass('active');
                var options_img = $(this).data("src");

                $(this).closest('.inner').find('.attachment-woocommerce_thumbnail').removeClass('none animated fadeIn').fadeOut(100, function () {
                    $(this).attr('src', options_img);
                    $(this).addClass('animated fadeIn').fadeIn(500);
                });
                $(this).closest('.item').find('.img_thumbnail').removeClass('none animated fadeIn').fadeOut(100, function () {
                    $(this).attr('src', options_img);
                    $(this).addClass('animated fadeIn').fadeIn(500);
                });
            }
        });

    }

    var stickyContent = function () {
        if ($(".sticky-sidebar").length) {
         $(".sticky-sidebar").theiaStickySidebar();
         }
    };

    var tf_Accordions = function () {
        if (matchMedia("only screen and (max-width: 767px)").matches) {
            $('.tf-accordion-ft').each(function() {
                $(this).find('.accordion-heading').on('click', function () {
                    if (!$(this).closest('.tf-accordion-ft').is('.active')) {
                        $(this).closest('.tf-accordion-ft').toggleClass('active');
                    } else {
                        $(this).closest('.tf-accordion-ft').toggleClass('active');
                    }
                });
            });
        }
    };

    var tf_360_image_product = function() {
        // if ( $('body').hasClass('single-product')) {
        if ($('#product-360-image').length) {
            $('.product-360-image').TreeSixtyImageRotate({
                totalFrames: $('.product-360-image').data("image"),
                endFrame: $('.product-360-image').data("image")
            }).initTreeSixty();
            
            $(".button-360-image,.button-close-360-image,.overlay-360-image").on( "click", function() {
                if($('.content-product-360-image').hasClass('active')){
                    $('.content-product-360-image').removeClass('active');	
                }else{
                    $('.content-product-360-image').addClass('active');
                }
            });
        }
	}

    var tf_popup_form = function () {
        if ($("#tf_form_popup").length > 0) {
          setTimeout(function () {
            $("#tf_form_popup").modal('show');
          }, 1000);
        }
    };
    
    var tf_popup_search = function () {
        $('.btn-search').on('click', function () {
            $("#tf_search_popup").modal('show');
        });
    }

    var tftabs = function() {   
     
        $('.tf-tabs-menu').each(function(){
            $(this).find('.tf-tabcontent').children().first().show();
            $(this).find('.tf-tabnav ul').children('li').on('click',function(){
                var liActive = $(this).index();
                var contentActive=$(this).siblings().removeClass('active').parents('.tf-tabs-menu').find('.tf-tabcontent').children().eq(liActive);
                contentActive.addClass('active').fadeIn("slow");
                contentActive.siblings().removeClass('active');
                $(this).addClass('active')
            });
        });
    }

    var add_to_cart_fixed = function () {
        $(window).on("load scroll resize", function () {
            if (matchMedia("only screen and (max-width: 767px)").matches) {
                if ($(".tf-add-to-cart").length > 0) {
                    var fixed = $(".tf-add-to-cart");
                        
                    var footer_shop = $(".site-footer").offset().top,
                        top = $('.woocommerce-product-details__short-description').offset().top;

                    $(window).scroll(function () {
                        if ($(this).scrollTop() > top && $(this).scrollTop() < (footer_shop)) {
                            fixed.addClass("show").fadeIn(1000);
                            $(".go-top").addClass("button-cart"); 
                        } else  {
                            fixed.removeClass("show");
                            $(".go-top").removeClass("button-cart"); 
                        }
                    });
                };
            };
        });
           
    };


    var tf_AddToCartSingle = function() {
        $(document).on('submit', '.cart', function(event){
            event.preventDefault();
        })
        $(document).on('click', '.single_add_to_cart_button', function(e) {
            var $thisbutton = $(this),
            $form = $thisbutton.closest('form.cart'),
                id = $thisbutton.val(),
                product_qty = $form.find('input[name=quantity]').val() || 1,
                product_id = $form.find('input[name=product_id]').val() || id,
                variation_id = $form.find('input[name=variation_id]').val() || 0;
   
            var data = {
                product_id: product_id,
                product_sku: '',
                quantity: product_qty,
                variation_id: variation_id,
            };

            $(document.body).trigger('adding_to_cart', [$thisbutton, data]);

            $.ajax({
                type: 'post',
                url: wc_add_to_cart_params.wc_ajax_url.replace(
                    '%%endpoint%%',
                    'add_to_cart'
                ),
                data: data,
                beforeSend: function(response) {
                    $thisbutton.removeClass('added').addClass('loading');
                },
                complete: function(response) {
                    $thisbutton.removeClass('loading').addClass('added');
                },
                success: function(response) {
                    tf_ToggleMiniCartType('show');
                    $('.cart-alert').remove();
                    // $('.cart-message-alert').append('<div class="cart-alert">' + product_qty  + ' Item added to cart. </div>');

                    if (response.error & response.product_url) {
                        window.location = response.product_url;
                        return;
                        
                    } else {
                        $(document.body).trigger('added_to_cart', [
                            response.fragments,
                            response.cart_hash
                        ]);
                        
                    }
                }
            });

            return false;
        });
    } 
// Dom Ready
$(function() { 
    tf_QuantityButton();
    tf_AddToCart();
    tf_ToggleMiniCart();
    tf_QuickView();
    tf_WishListAdd();
    tf_countdown();
    Search_Product();  
    stickyContent();
    productOptions();
    FilterProduct();
    tf_Accordions();
    tf_360_image_product();
    tf_popup_search();
    tftabs();
    add_to_cart_fixed();
    tf_popup_form();
    tf_AddToCartSingle();
});
})(jQuery);