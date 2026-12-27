# XTREME website redesign

A company website retold as one story: a camera opens into its parts, and its cable leads through a battery to a cabinet that puts out its own fire.

**[Open the live site](https://xs-technologies.com)**. The redesign went live on 26 December 2026.

![Scrolling opens a camera, follows its cable to a battery, and ends at the fire suppression tube](preview.gif)

XTREME Systems and Technologies supplies security, access control and energy systems. The site has 109 pages, including 53 products, 15 projects and 6 blog posts.

## See it

| | |
|---|---|
| ![Map of a site with camera points](opening-map.jpg) **Opening map.** Each point shows what that camera sees. | ![Camera split into its parts](camera-opens.jpg) **3D story.** Scroll to open each product, then select a part. |
| ![Flap barrier with glass wings](access-control.jpg) **Access control.** The barrier opens in 3D. | ![Solar roof wired to a battery](energy.jpg) **Energy.** Power runs from the roof to the battery. |
| ![Network switch page in the light theme](product-light.jpg) **Product page, light.** | ![Dome camera page in the dark theme](product-dark.jpg) **Product page, dark.** |

| | | | |
|---|---|---|---|
| ![Map on a phone](phone-map.jpg) | ![Cameras on a phone](phone-cameras.jpg) | ![Product on a phone](phone-product.jpg) | ![Contact on a phone](phone-contact.jpg) |

Short videos: [turning a product in 3D](3d-switch.mp4) and [switching from day to night](day-night.mp4).

## How it is made

| Part | Used |
|---|---|
| Server | PHP 8.3 with the company's existing database and admin panel |
| 3D | three.js |
| Scripts and styles | Plain JavaScript and CSS, about 5,300 lines, no framework |
| Pictures | WebP, in several sizes |

If a device cannot show 3D, a still picture takes its place. Visitors who ask for less motion get a calmer page.

## Checked on the live site

- All 109 pages open, and all 372 linked files load.
- No script errors or sideways scrolling on five page types, at desktop and phone size.
- The first response arrives in 0.4 to 0.6 seconds.

Not yet tested: real phones, Safari, Firefox, screen readers, and a quote request through to its email.

## Rights

The website's code is not published here. XTREME's logos, text and product pictures belong to the company.
