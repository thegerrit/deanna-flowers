# Flower Shop Static Website Plan

## Goal Description
Build a static website for a flower shop to display flowers, prices, their availability (sold out status), and allow filtering/sorting by category (e.g., color). The site will also feature a personalized bio section and a custom cover image managed by the owner. The core requirement is that this website must be "zero-maintenance" for the developer, while allowing the shop owner (the aunt) to easily update the website content via Google Drive and Google Sheets without any technical background. The website needs to have a modern, dynamic, and beautiful aesthetic to showcase the products well.

## Proposed Changes
### Architecture & Tech Stack
- **Frontend Framework**: **Vite + React**. This allows for a clean, component-based architecture and state management while outputting purely static files for delivery. It remains "zero-maintenance" as there is no backend to manage once the site is deployed.
- **Hosting**: GitHub Pages, Netlify Drop, or Vercel. These provide free, fast, and automated static hosting globally.
- **Design System**: A clean, premium aesthetic with smooth hover animations (glassmorphism or soft drop shadows), using carefully curated, vibrant colors that highlight the floral photography. Google Fonts (e.g. Outfit, Playfair Display) will be used for elegant typography.

### Data Flow & Storage
1. **Google Drive (Image Hosting)**: The aunt creates a folder in Google Drive and sets its visibility to "Anyone with the link". The images will be uploaded here.
2. **Google Sheets (Database)**: The aunt manages a spreadsheet with two tabs:
    - **Inventory Tab**: Columns for `Flower Name`, `Price`, `Photo Link`, `Category`, and `Sold Out`.
    - **Settings Tab**: Two columns (`Setting Name` and `Value`) to store the `Shop Bio` (paragraphs) and `Cover Image Link`.
3. **Publishing Data**: Each tab of the spreadsheet will be "Published to the Web" as a CSV file. This provides two free, read-only API endpoints (one for flowers, one for site settings).
4. **Website Rendering**: On load, the React application (`useEffect`) fetches both CSV URLs using `fetch`. The data is parsed and stored in state (`useState`). Components will then render the site header (bio/cover image) and the product grid. The application will handle category filtering and correctly format Google Drive links into direct image URLs.

## Verification Plan
### Automated Tests
- Validate the CSV parsing logic with a few different mock variations of the data (e.g., spaces instead of commas, empty rows).
- Ensure the JavaScript correctly manages image loading errors or broken links by providing an elegant placeholder (e.g. the generate_image tool).

### Manual Verification
- Deploy a functional prototype with a sample Google Sheet and test adding new rows to the sheet to ensure they reflect dynamically on the website within 5 minutes (due to Google's CSV cache). Ensure visually stunning elements like glass effect and hover animations work properly on modern desktop and mobile browsers.
