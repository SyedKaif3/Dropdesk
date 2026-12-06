export type ToolCategory =
  | "PDF"
  | "Images & Design"
  | "Text & Writing"
  | "Data & CSV"
  | "Developer"
  | "Student & Math"
  | "Business & Creator";

export const TOOL_CATEGORIES: ToolCategory[] = [
  "PDF",
  "Images & Design",
  "Text & Writing",
  "Data & CSV",
  "Developer",
  "Student & Math",
  "Business & Creator",
];

export interface DeskToolMeta {
  id: string;
  name: string;
  category: ToolCategory;
  desc: string;
  formatTag: string;
}

export const TOOL_CATALOG: DeskToolMeta[] = [
  // 1. PDF (10)
  { id: "pdf-merge", name: "Merge PDFs", category: "PDF", desc: "Combine multiple PDFs in custom order.", formatTag: "PDF" },
  { id: "pdf-split", name: "Split & extract PDF", category: "PDF", desc: "Extract page ranges or split every page into a ZIP.", formatTag: "PDF, ZIP" },
  { id: "pdf-compress", name: "Compress & clean PDF", category: "PDF", desc: "Optimize PDF streams and strip editor metadata.", formatTag: "PDF" },
  { id: "pdf-rotate", name: "Rotate & watermark PDF", category: "PDF", desc: "Rotate sideways pages and add diagonal watermarks.", formatTag: "PDF" },
  { id: "images-to-pdf", name: "Images to PDF", category: "PDF", desc: "Pack PNG, JPG, or WebP images into one PDF.", formatTag: "Image to PDF" },
  { id: "text-to-pdf", name: "Notes to PDF", category: "PDF", desc: "Turn plain text or essays into a clean A4 PDF.", formatTag: "Text to PDF" },
  { id: "pdf-sign", name: "Sign & stamp PDF", category: "PDF", desc: "Draw a signature or place a text stamp on any page.", formatTag: "PDF" },
  { id: "pdf-remove-pages", name: "Remove PDF pages", category: "PDF", desc: "Delete unwanted pages from any PDF.", formatTag: "PDF" },
  { id: "pdf-page-numbers", name: "Add PDF page numbers", category: "PDF", desc: "Stamp clean page numbers at the bottom of every page.", formatTag: "PDF" },
  { id: "pdf-metadata", name: "PDF metadata inspector", category: "PDF", desc: "View page count, dimensions, title, author, and creator.", formatTag: "PDF info" },

  // 2. Images & Design (14)
  { id: "img-compress", name: "Compress & convert", category: "Images & Design", desc: "Convert PNG, JPG, and WebP with live preview and quality slider.", formatTag: "WebP, JPG, PNG" },
  { id: "img-resize", name: "Resize & crop", category: "Images & Design", desc: "Crop to X banner, square, 16:9, 9:16, or custom px.", formatTag: "PNG" },
  { id: "img-rotate", name: "Rotate & flip image", category: "Images & Design", desc: "Rotate 90°, 180°, 270° or flip horizontally and vertically.", formatTag: "PNG" },
  { id: "img-blur", name: "Blur & redact screenshot", category: "Images & Design", desc: "Drag boxes over emails, numbers, or faces to blur or blackout.", formatTag: "PNG" },
  { id: "exif-strip", name: "EXIF stripper", category: "Images & Design", desc: "Remove GPS coordinates and camera metadata from photos.", formatTag: "Clean JPG" },
  { id: "qr-studio", name: "QR generator", category: "Images & Design", desc: "Create direct PNG or SVG QR codes with custom colors.", formatTag: "PNG, SVG" },
  { id: "img-filters", name: "Image filters", category: "Images & Design", desc: "Adjust brightness, contrast, grayscale, sepia, and invert live.", formatTag: "PNG" },
  { id: "img-color-picker", name: "Image color picker", category: "Images & Design", desc: "Click anywhere on an image to copy HEX and RGB colors.", formatTag: "HEX, RGB" },
  { id: "favicon-pack", name: "Favicon & icon pack", category: "Images & Design", desc: "Generate 16, 32, 180, and 512px PNG icons in a ZIP.", formatTag: "ZIP" },
  { id: "svg-to-png", name: "SVG to PNG converter", category: "Images & Design", desc: "Render any SVG code or file to crisp high-res PNG.", formatTag: "SVG to PNG" },
  { id: "meme-maker", name: "Image caption & meme", category: "Images & Design", desc: "Add bold top and bottom captions onto any image.", formatTag: "PNG" },
  { id: "placeholder-gen", name: "Placeholder image maker", category: "Images & Design", desc: "Create custom-sized mockup PNGs with label and colors.", formatTag: "PNG" },
  { id: "css-gradient", name: "CSS gradient builder", category: "Images & Design", desc: "Design multi-stop linear gradients and copy CSS.", formatTag: "CSS" },
  { id: "aspect-ratio", name: "Aspect ratio calculator", category: "Images & Design", desc: "Lock ratios and compute scaled width or height.", formatTag: "Ratio" },

  // 3. Text & Writing (14)
  { id: "word-counter", name: "Word counter & case", category: "Text & Writing", desc: "Count words, characters, sentences, read time, and switch case.", formatTag: "Text" },
  { id: "markdown-editor", name: "Markdown editor", category: "Text & Writing", desc: "Write Markdown with live preview and export MD or HTML.", formatTag: "MD, HTML" },
  { id: "diff-checker", name: "Diff checker", category: "Text & Writing", desc: "Compare two drafts or code snippets line by line.", formatTag: "Diff" },
  { id: "dedupe-lines", name: "Remove duplicate lines", category: "Text & Writing", desc: "Strip repeated lines and keep unique entries.", formatTag: "Lines" },
  { id: "sort-lines", name: "Sort & shuffle lines", category: "Text & Writing", desc: "Sort A–Z, Z–A, reverse, or shuffle text lines.", formatTag: "Lines" },
  { id: "find-replace", name: "Find & replace", category: "Text & Writing", desc: "Bulk replace text or regex patterns instantly.", formatTag: "Text" },
  { id: "text-cleaner", name: "Text & HTML cleaner", category: "Text & Writing", desc: "Strip extra spaces, blank lines, and HTML tags.", formatTag: "Clean text" },
  { id: "case-dev", name: "Developer case converter", category: "Text & Writing", desc: "Convert to camelCase, snake_case, kebab-case, or URL slug.", formatTag: "Slug" },
  { id: "lorem-gen", name: "Lorem ipsum generator", category: "Text & Writing", desc: "Generate clean placeholder paragraphs or sentences.", formatTag: "Text" },
  { id: "text-reverse", name: "Reverse text & words", category: "Text & Writing", desc: "Reverse characters, words, or line order.", formatTag: "Text" },
  { id: "list-comma", name: "List to comma / CSV", category: "Text & Writing", desc: "Convert newline lists into comma-separated items and back.", formatTag: "List" },
  { id: "char-freq", name: "Word & char frequency", category: "Text & Writing", desc: "See most repeated words in essays or articles.", formatTag: "Stats" },
  { id: "morse-code", name: "Morse code translator", category: "Text & Writing", desc: "Translate plain text to Morse code and back.", formatTag: "Morse" },
  { id: "upside-down", name: "Unicode text styler", category: "Text & Writing", desc: "Convert text to bold sans, monospace, or flipped Unicode.", formatTag: "Unicode" },

  // 4. Data & CSV (10)
  { id: "csv-viewer", name: "CSV viewer & JSON", category: "Data & CSV", desc: "Inspect CSV files as a table and export to JSON.", formatTag: "CSV, JSON" },
  { id: "json-to-csv", name: "JSON to CSV converter", category: "Data & CSV", desc: "Convert JSON arrays into clean downloadable CSV.", formatTag: "JSON to CSV" },
  { id: "json-format", name: "JSON formatter", category: "Data & CSV", desc: "Format, validate, and minify JSON.", formatTag: "JSON" },
  { id: "json-keys", name: "JSON key extractor", category: "Data & CSV", desc: "Flatten and extract all keys or paths from JSON.", formatTag: "JSON" },
  { id: "tsv-csv", name: "TSV to CSV converter", category: "Data & CSV", desc: "Convert tab-separated spreadsheet pastes to CSV.", formatTag: "TSV, CSV" },
  { id: "xml-format", name: "XML / HTML formatter", category: "Data & CSV", desc: "Indent and clean messy XML or HTML markup.", formatTag: "XML, HTML" },
  { id: "yaml-json", name: "YAML to JSON", category: "Data & CSV", desc: "Convert simple key-value YAML configs into JSON.", formatTag: "YAML, JSON" },
  { id: "sql-format", name: "SQL formatter", category: "Data & CSV", desc: "Cleanly format SELECT, JOIN, and WHERE clauses.", formatTag: "SQL" },
  { id: "mock-data", name: "Mock JSON / CSV data", category: "Data & CSV", desc: "Generate sample user rows in JSON or CSV for testing.", formatTag: "JSON, CSV" },
  { id: "csv-column-extract", name: "CSV column extractor", category: "Data & CSV", desc: "Pick and extract a single column from CSV text.", formatTag: "CSV" },

  // 5. Developer (14)
  { id: "jwt-decode", name: "JWT decoder", category: "Developer", desc: "Inspect JWT header, payload, and expiry locally.", formatTag: "JWT" },
  { id: "hash-b64", name: "SHA-256 & Base64", category: "Developer", desc: "Compute SHA-256/512 hashes and encode/decode Base64.", formatTag: "Crypto" },
  { id: "pass-gen", name: "Password generator", category: "Developer", desc: "Create random passwords using browser crypto.", formatTag: "Offline" },
  { id: "url-encode", name: "URL encoder & parser", category: "Developer", desc: "Encode, decode, and inspect URL query parameters.", formatTag: "URL" },
  { id: "html-entities", name: "HTML entity encoder", category: "Developer", desc: "Escape or unescape HTML special characters.", formatTag: "HTML" },
  { id: "uuid-gen", name: "UUID v4 generator", category: "Developer", desc: "Generate bulk cryptographically random UUIDs.", formatTag: "UUID" },
  { id: "regex-tester", name: "Regex tester", category: "Developer", desc: "Test regular expressions with live match highlights.", formatTag: "Regex" },
  { id: "unix-time", name: "Unix timestamp tool", category: "Developer", desc: "Convert Unix epochs to UTC and local dates.", formatTag: "Epoch" },
  { id: "cron-helper", name: "Cron expression helper", category: "Developer", desc: "Decode common 5-field cron schedules into plain English.", formatTag: "Cron" },
  { id: "http-status", name: "HTTP status lookup", category: "Developer", desc: "Search 2xx, 3xx, 4xx, and 5xx HTTP status codes.", formatTag: "HTTP" },
  { id: "css-minify", name: "CSS minifier", category: "Developer", desc: "Strip comments and whitespace from CSS stylesheets.", formatTag: "CSS" },
  { id: "color-convert", name: "HEX / RGB / HSL converter", category: "Developer", desc: "Convert color formats and preview contrast.", formatTag: "Color" },
  { id: "ip-subnet", name: "IPv4 CIDR calculator", category: "Developer", desc: "Calculate network range, broadcast, and host count.", formatTag: "CIDR" },
  { id: "env-parser", name: ".env to JSON converter", category: "Developer", desc: "Convert .env key=value files into JSON objects.", formatTag: "ENV" },

  // 6. Student & Math (14)
  { id: "gpa-calc", name: "GPA & CGPA calculator", category: "Student & Math", desc: "Compute semester GPA from course credits and grades.", formatTag: "GPA" },
  { id: "percent-calc", name: "Percentage & marks", category: "Student & Math", desc: "Calculate percentages, marks needed, and % change.", formatTag: "Math" },
  { id: "pomodoro", name: "Pomodoro study timer", category: "Student & Math", desc: "25/5 focus timer with live countdown in your tab.", formatTag: "Timer" },
  { id: "sci-calc", name: "Expression calculator", category: "Student & Math", desc: "Evaluate math expressions with sin, cos, sqrt, and log.", formatTag: "Math" },
  { id: "unit-convert", name: "Unit converter", category: "Student & Math", desc: "Convert length, weight, temperature, speed, and data.", formatTag: "Units" },
  { id: "date-diff", name: "Age & date difference", category: "Student & Math", desc: "Find exact days, weeks, and months between two dates.", formatTag: "Dates" },
  { id: "timezone-conv", name: "Timezone converter", category: "Student & Math", desc: "Compare current time across major world cities.", formatTag: "Time" },
  { id: "discount-tax", name: "Discount & tax calculator", category: "Student & Math", desc: "Find final price after percentage discount and tax.", formatTag: "Price" },
  { id: "margin-markup", name: "Profit margin & markup", category: "Student & Math", desc: "Compute gross margin, markup %, and profit.", formatTag: "Finance" },
  { id: "emi-calc", name: "Loan & EMI calculator", category: "Student & Math", desc: "Calculate monthly payment and total interest.", formatTag: "Loan" },
  { id: "tip-split", name: "Bill & tip splitter", category: "Student & Math", desc: "Split a group bill with tip per person.", formatTag: "Split" },
  { id: "typing-test", name: "Typing speed (WPM) test", category: "Student & Math", desc: "Measure your live words per minute and accuracy.", formatTag: "WPM" },
  { id: "base-convert", name: "Binary / Hex / Decimal", category: "Student & Math", desc: "Convert numbers across Binary, Octal, Decimal, and Hex.", formatTag: "Radix" },
  { id: "random-picker", name: "Random picker & dice", category: "Student & Math", desc: "Pick a random winner from a list, flip a coin, or roll dice.", formatTag: "Random" },

  // 7. Business & Creator (8)
  { id: "invoice-gen", name: "Invoice PDF generator", category: "Business & Creator", desc: "Build a clean itemized invoice and download as PDF.", formatTag: "PDF" },
  { id: "utm-builder", name: "UTM link builder", category: "Business & Creator", desc: "Generate clean campaign tracking URLs for posts.", formatTag: "URL" },
  { id: "social-counter", name: "X & YouTube length check", category: "Business & Creator", desc: "Check post, bio, and title character limits.", formatTag: "Social" },
  { id: "hashtag-clean", name: "Hashtag formatter", category: "Business & Creator", desc: "Clean, deduplicate, and format hashtags from keywords.", formatTag: "Tags" },
  { id: "study-checklist", name: "Study & task checklist", category: "Business & Creator", desc: "Local to-do checklist saved in your browser.", formatTag: "Tasks" },
  { id: "email-sig", name: "Email signature builder", category: "Business & Creator", desc: "Create a clean HTML email signature and copy it.", formatTag: "HTML" },
  { id: "habit-counter", name: "Daily streak tracker", category: "Business & Creator", desc: "Track daily study or coding habits locally.", formatTag: "Tracker" },
  { id: "read-time-plan", name: "Study reading planner", category: "Business & Creator", desc: "Estimate pages per day needed to finish a book.", formatTag: "Plan" },
];
