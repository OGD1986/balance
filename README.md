# Balance V3

A static finance tracker for GitHub Pages. The development build starts in demo mode.
To enter your own records, create a private vault in **Settings**.

## Put it on GitHub Pages

1. Extract the ZIP and upload its contents to the root of the branch you want to publish.
2. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, and select your branch and **/ (root)**.
3. Open the HTTPS Pages address. The first load needs an internet connection. The app shell is cached for later offline use in browsers that support service workers.

The site contains app code and sample figures. Financial records and passphrases are never sent to GitHub by the app. Keep exported backups out of the repository.

## Using Balance

- **Income** records employment and PAYE totals, clients and invoices. Enter the date payment was actually received when recording or paying an invoice.
- **Wealth** records dated snapshots of cash, investments, other assets and debts. Saving the same date replaces that snapshot. The chart reflects recorded balances without fetching prices.
- **Tax** estimates England Self Assessment for 2026/27 using employment and cash-basis freelance income. Enter allowable expenses and any Plan 2 repayments from payroll. See the in-app calculation scope for exclusions.
- **Settings** can create an empty private vault, lock it, or export a password-protected backup. For recovery, open Balance in a fresh browser profile and restore the backup with the original passphrase.

Your vault belongs to the browser and website address where it was created. Use one open editing tab at a time. Export an encrypted backup regularly, especially before clearing site data, changing devices, or changing the site address. Balance cannot recover a forgotten passphrase. Use a long, unique passphrase and keep it separately from the backup.
