---
title: XTREME, a camera that opens as you scroll
description: A company website redesigned as one 3D story, from a security camera to a battery to a fire suppression tube. Live with 109 pages.
date: 2026-12-27
repo:
area: apps
stack: PHP 8.3, three.js, JavaScript, CSS, WebP
---

## Problem

XTREME Systems and Technologies supplies security, access control and energy systems. Its website covers 53 products, 15 projects and 6 blog posts. A list of that size tells visitors what is for sale. It does not show how the pieces belong together.

The redesign answers with one story. A camera opens into its parts, and its cable leads through a battery to a cabinet that puts out its own fire.


## Objectives

- Explain the products by showing them, opened and connected.
- Keep the company's existing database and admin panel.
- Give every device a usable page, including those that cannot show 3D.
- Respect visitors who ask for less motion.
- Offer a light and a dark theme on desktop and phone.

## Architecture

![The database feeds PHP, which builds the page. Browsers that can show 3D get a three.js scene. Others get a still picture.](/diagrams/xtreme.svg)

| Part | Used |
|---|---|
| Server | PHP 8.3 with the existing database and admin panel |
| 3D | three.js |
| Scripts and styles | Plain JavaScript and CSS, about 5,300 lines, no framework |
| Pictures | WebP, in several sizes |

The 3D story sits on top of ordinary pages. Without it, a visitor still gets the text and a picture.

## How it works

**The opening map.** The home page starts with a site seen from above, with points marked across it. Each point shows what that camera sees. A small note on the page says the map is an illustration.

![A dark map of a site with camera points and a warehouse view](/case-studies/xtreme/opening-map.jpg)

**The camera.** Scrolling separates a dome camera into its cover, infrared lights, lens, circuit board and base. A visitor can also select a part by name and read one line about it.

![The camera separated into its parts, with the infrared lights selected](/case-studies/xtreme/camera-opens.jpg)

**The cable.** A red fire-resistant cable leaves the camera and leads the visitor onward. It opens to show its copper conductors, then arrives at a wall battery, which also comes apart. The story ends at a tube that releases its agent onto a fire in the cabinet.

**Access control and energy.** Other scenes show a flap barrier opening its glass wings and a solar roof feeding a battery.

![A flap barrier with glass wings and its main specifications](/case-studies/xtreme/access-control.jpg)

**Product pages.** Each one puts the product name, a plain description and three actions at the top: request a quote, add to a shortlist or download the datasheet. Short videos show [turning a product in 3D](/case-studies/xtreme/3d-switch.mp4) and [switching from day to night](/case-studies/xtreme/day-night.mp4).

## Decisions that mattered

**One cable through the whole story.** The products come from different categories. The cable gives them an order, so a visitor sees a system.

**No framework.** The scripts and styles are plain JavaScript and CSS. The server side stayed with the company's database and admin panel, so the redesign did not need a new content system.

**A still picture as the fallback.** If a device cannot show 3D, a picture takes its place. The message survives without the effect.

**A calmer page on request.** Visitors who ask for less motion get a quieter version.

**Phones get their own layout.** On a small screen the map, the text and the buttons stack in one column, and the navigation becomes a menu.

| | |
|---|---|
| ![Opening map on a phone](/case-studies/xtreme/phone-map.jpg) | ![Product page on a phone in the light theme](/case-studies/xtreme/phone-product.jpg) |

## Testing

These checks were made on the live site:

- All 109 pages open.
- All 372 linked files load.
- Five page types show no script errors and no sideways scrolling, at desktop and phone size.
- The first response arrives in 0.4 to 0.6 seconds.

## Results

The redesign went live on 26 December 2026 at [xs-technologies.com](https://xs-technologies.com). It has 109 pages, and the checks above passed on the live version.

The light and dark themes both cover the product pages.

| Light | Dark |
|---|---|
| ![Network switch page in the light theme](/case-studies/xtreme/product-light.jpg) | ![Dome camera page in the dark theme](/case-studies/xtreme/product-dark.jpg) |

The project records no figures for visits, enquiries or sales, so I make no claim about them.

## Limits

- The site has not been tested on real phones, in Safari or in Firefox.
- It has not been tested with a screen reader.
- A quote request has not been followed all the way to the email it should send.
- The first response time does not describe how long the 3D scenes take to appear.
- The website's code is not published. XTREME's logos, text and product pictures belong to the company.

## What I learned

A 3D scene needs a job. Here each scene answers a question a buyer might ask: what is inside, what connects to it, and what keeps it safe.

The fallback is part of the design. Once every scene has a still picture, 3D can be ambitious without shutting anyone out.

A check only covers what it touched. Opening 109 pages finds broken links. It does not find a quote form that fails after the last click, so that test is still needed.
