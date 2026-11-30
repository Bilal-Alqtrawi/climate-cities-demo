# Editor guide (no coding needed)

The site has a content dashboard at **/admin**. Everything you change there is saved with a full history, and the live site updates by itself about a minute later.

## Open the dashboard
- **On the live site:** go to `https://<your-site>/admin/` and log in with GitHub.
- **On your computer (testing):** run `npm run cms` in one terminal and `npm run dev` in another, then open `http://localhost:4321/admin/`.

## Edit a headline statement
1. Click **Headline statements**.
2. Choose the statement. Switch between **en** and **ar** at the top to edit each language.
3. Change the text and click **Publish**.

## Add a figure
1. Click **Figures → New Figure**.
2. Give it an ID like `fig-3` and a number.
3. Choose **Type: image**, upload the image, and fill in the title, caption, **alt text** (describe what the image shows for people who can't see it) and source.
4. Do the same in the **ar** tab, then **Publish**.
5. To show it inside a chapter, open the chapter and add `fig-3` to **Figure IDs in this chapter**.

## Replace the report PDF
1. Click **Report (cover)** and open the report.
2. Under **Full report PDF**, upload the new file.
3. **Publish**.

## Good habits
- Keep headline statements to one short sentence.
- Always write alt text for images.
- Fill in both languages before publishing.
