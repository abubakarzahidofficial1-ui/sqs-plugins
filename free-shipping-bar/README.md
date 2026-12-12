# Free Shipping Progress Bar for Squarespace 7.1

Shows shoppers how much more they need to spend to get free shipping, on the cart page and in a thin bar at the top of every page.

Requires a Squarespace plan with Code Injection (Core or higher). Works with Squarespace 7.1.

## Install (2 minutes)

1. In Squarespace, open **Settings > Developer Tools > Code Injection** (older menus: **Settings > Advanced > Code Injection**).
2. Paste this into the **Header** box:

```html
<!-- Free Shipping Progress Bar by Digiverse -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/abubakarzahidofficial1-ui/sqs-plugins@1.1.0/free-shipping-bar/dgv-free-shipping-bar.min.css">
<script>
  window.DGV_FREE_SHIPPING = {
    threshold: 75,
    msgEmpty: 'Free shipping on orders over {threshold}',
    msgProgress: 'You are {remaining} away from free shipping',
    msgSuccess: 'You have unlocked free shipping'
  };
</script>
```

3. Paste this into the **Footer** box:

```html
<script src="https://cdn.jsdelivr.net/gh/abubakarzahidofficial1-ui/sqs-plugins@1.1.0/free-shipping-bar/dgv-free-shipping-bar.min.js" defer></script>
```

4. Click **Save**. Set `threshold` to the same amount as your free shipping rule in **Commerce > Shipping**.

## Settings

| Setting | Default | What it does |
|---|---|---|
| `threshold` | `75` | Order amount that gets free shipping |
| `currency` | `'auto'` | Your store currency is detected. Or set `'USD'`, `'GBP'`, `'EUR'` |
| `locale` | `'auto'` | Number format, e.g. `'de-DE'` shows `25 €` |
| `showOnCart` | `true` | Bar above the Checkout button |
| `showSitewide` | `true` | Thin bar on every page |
| `sitewidePosition` | `'top'` | `'top'` or `'bottom'` |
| `hideSitewideWhenEmpty` | `false` | Hide the page bar until something is in the cart |
| `msgEmpty`, `msgProgress`, `msgSuccess` | see above | Your own wording. Use `{threshold}` and `{remaining}` |
| `barColor` | `'#1f7a4d'` | Fill color |
| `sitewideBg`, `sitewideText` | `'#111111'`, `'#ffffff'` | Page bar colors |

## FAQ

**Does it change my shipping price?** No. Squarespace still applies your shipping rules at checkout. The bar only shows progress toward them.

**Does it update live?** Yes. It reads the shopper's cart from Squarespace on every page and updates when items are added or quantities change.

**Does it show on the checkout page?** No. Squarespace does not allow code on checkout.

**Something looks wrong.** Add `?dgv-debug` to the page address and open the browser console. Send us what it prints.
