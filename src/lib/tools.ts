/**
 * Registry for the fully client-side utility tools.
 * Every entry here maps to /tools/<slug> and to a card in the Toolbox.
 */

export type ToolCategory = "Image & PDF" | "Developer" | "Design" | "Utilities";

export type ToolIcon =
  | "image"
  | "resize"
  | "pdf"
  | "stack"
  | "scissors"
  | "file-image"
  | "svg"
  | "favicon"
  | "heic"
  | "base64"
  | "braces"
  | "hash"
  | "key"
  | "qr"
  | "jwt"
  | "diff"
  | "regex"
  | "palette"
  | "contrast"
  | "ruler"
  | "clock"
  | "text";

export type ToolMeta = {
  slug: string;
  name: string;
  /** Short label used on the toolbox card. */
  short: string;
  /** Page <h1>. */
  title: string;
  description: string;
  category: ToolCategory;
  icon: ToolIcon;
  keywords: string[];
  steps: string[];
};

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Image & PDF",
  "Developer",
  "Design",
  "Utilities",
];

export const NEW_TOOLS: ToolMeta[] = [
  {
    slug: "image-converter",
    name: "Image Converter",
    short: "Convert between PNG, JPG and WebP without uploading anything.",
    title: "Image Converter",
    description:
      "Convert PNG, JPG, WebP, GIF, BMP and SVG images between formats entirely in your browser. Pick the output format and quality, preview the result, then download — no uploads, no tracking.",
    category: "Image & PDF",
    icon: "image",
    keywords: [
      "image converter",
      "png to jpg",
      "jpg to png",
      "png to webp",
      "webp to png",
      "convert image online",
    ],
    steps: [
      "Drop or choose an image — it never leaves your device.",
      "Pick PNG, JPG or WebP and adjust the quality slider.",
      "Preview the result and download it with one click.",
    ],
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    short: "Resize and compress images to exact pixel dimensions.",
    title: "Image Resizer",
    description:
      "Resize images to any width and height and compress them in your browser. Keep the aspect ratio locked, pick an output format and quality, then download the result instantly.",
    category: "Image & PDF",
    icon: "resize",
    keywords: [
      "image resizer",
      "resize image online",
      "compress image",
      "resize jpg",
      "resize png",
      "image dimensions",
    ],
    steps: [
      "Drop an image to load its dimensions.",
      "Set the target width/height (aspect ratio stays locked by default).",
      "Choose a format and quality, then download the resized image.",
    ],
  },
  {
    slug: "pdf-merge",
    name: "PDF Merge",
    short: "Combine several PDF files into one document.",
    title: "PDF Merge",
    description:
      "Merge multiple PDF files into a single document in your browser. Reorder files, remove pages you do not need, and download the combined PDF — nothing is uploaded.",
    category: "Image & PDF",
    icon: "stack",
    keywords: [
      "merge pdf",
      "combine pdf",
      "join pdf files",
      "pdf merger online",
      "merge pdf free",
    ],
    steps: [
      "Add two or more PDF files.",
      "Drag files into the order you want them merged.",
      "Click Merge and download the combined PDF.",
    ],
  },
  {
    slug: "pdf-split",
    name: "PDF Split",
    short: "Extract a page range from a PDF into a new file.",
    title: "PDF Split",
    description:
      "Split a PDF in your browser by extracting any page range into a new document. Enter pages like 1-3,5 to keep exactly what you need, then download the new PDF.",
    category: "Image & PDF",
    icon: "scissors",
    keywords: [
      "split pdf",
      "extract pdf pages",
      "pdf splitter",
      "pdf page range",
      "separate pdf pages",
    ],
    steps: [
      "Choose a PDF and we read its page count locally.",
      "Enter the pages to keep, for example 1-3,5.",
      "Click Split and download the new PDF.",
    ],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    short: "Render PDF pages as high-quality JPG images.",
    title: "PDF to JPG",
    description:
      "Convert PDF pages to JPG images directly in your browser. Each page is rendered at high resolution and can be downloaded individually — your PDF is never uploaded.",
    category: "Image & PDF",
    icon: "file-image",
    keywords: [
      "pdf to jpg",
      "pdf to image",
      "convert pdf to jpeg",
      "pdf page to image",
      "pdf to png",
    ],
    steps: [
      "Choose a PDF file — it is processed on your device.",
      "Every page is rendered to a JPG preview.",
      "Download individual pages or all of them one by one.",
    ],
  },
  {
    slug: "svg-to-png",
    name: "SVG to PNG",
    short: "Rasterize SVG code or files into a crisp PNG.",
    title: "SVG to PNG",
    description:
      "Convert SVG files or pasted SVG markup into PNG images at any size. Transparency, background colour and scale are all handled locally in your browser.",
    category: "Image & PDF",
    icon: "svg",
    keywords: [
      "svg to png",
      "convert svg",
      "svg to image",
      "svg to png converter",
      "rasterize svg",
    ],
    steps: [
      "Upload an .svg file or paste the SVG markup.",
      "Choose the output width and an optional background colour.",
      "Render and download a crisp PNG.",
    ],
  },
  {
    slug: "favicon-generator",
    name: "Favicon Generator",
    short: "Create favicon PNGs and a multi-size .ico file.",
    title: "Favicon Generator",
    description:
      "Turn any square image into favicon PNGs and a multi-resolution favicon.ico. Everything is generated in your browser with the Canvas API — no uploads.",
    category: "Image & PDF",
    icon: "favicon",
    keywords: [
      "favicon generator",
      "favicon ico",
      "create favicon",
      "favicon png",
      "website icon generator",
    ],
    steps: [
      "Drop a square image (at least 512 × 512 works best).",
      "We generate 16, 32, 48, 180, 192 and 512 px icons plus favicon.ico.",
      "Download the individual PNGs or the .ico file.",
    ],
  },
  {
    slug: "heic-to-jpg",
    name: "HEIC to JPG",
    short: "Convert iPhone HEIC photos to JPG locally.",
    title: "HEIC to JPG",
    description:
      "Convert HEIC and HEIF photos from iPhone to JPG in your browser. The decoder runs locally on your device, so your photos are never uploaded.",
    category: "Image & PDF",
    icon: "heic",
    keywords: [
      "heic to jpg",
      "heic to jpeg",
      "convert heic",
      "iphone photo converter",
      "heif to jpg",
    ],
    steps: [
      "Choose a HEIC/HEIF photo from your device.",
      "The converter loads locally and decodes the image.",
      "Preview the JPG and download it.",
    ],
  },
  {
    slug: "base64",
    name: "Base64 Encoder",
    short: "Encode and decode text or files as Base64.",
    title: "Base64 Encode / Decode",
    description:
      "Encode text or files to Base64 and decode Base64 back to text or a downloadable file. Unicode-safe and fully client-side, with no uploads.",
    category: "Developer",
    icon: "base64",
    keywords: [
      "base64 encode",
      "base64 decode",
      "base64 converter",
      "file to base64",
      "base64 to image",
    ],
    steps: [
      "Choose the Text or File tab.",
      "Encode or decode — Unicode text is handled correctly.",
      "Copy the output or download the decoded file.",
    ],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    short: "Format, validate and minify JSON instantly.",
    title: "JSON Formatter",
    description:
      "Format, validate and minify JSON in your browser. See syntax errors with line and column details, copy the clean output or download it as a .json file.",
    category: "Developer",
    icon: "braces",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "minify json",
      "json pretty print",
    ],
    steps: [
      "Paste or drop JSON into the editor.",
      "Format it with 2/4 spaces or minify it.",
      "Copy the result or download a .json file.",
    ],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    short: "Generate MD5, SHA-1 and SHA-256/384/512 hashes.",
    title: "Hash Generator",
    description:
      "Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes for any text. Hashing runs entirely in your browser using the Web Crypto API.",
    category: "Developer",
    icon: "hash",
    keywords: [
      "hash generator",
      "md5 generator",
      "sha256 generator",
      "sha1 hash",
      "checksum generator",
    ],
    steps: [
      "Type or paste the text you want to hash.",
      "Choose one or more algorithms.",
      "Copy the hex digest you need.",
    ],
  },
  {
    slug: "generators",
    name: "UUID & Password",
    short: "Generate secure UUID v4 values and passwords.",
    title: "UUID / Password Generator",
    description:
      "Generate cryptographically secure UUID v4 identifiers and strong random passwords in your browser. Choose length and character sets, then copy with one click.",
    category: "Developer",
    icon: "key",
    keywords: [
      "uuid generator",
      "password generator",
      "random password",
      "uuid v4",
      "strong password",
    ],
    steps: [
      "Switch between the UUID and Password tabs.",
      "Pick a password length and the character sets to include.",
      "Generate and copy the values you need.",
    ],
  },
  {
    slug: "qr-scanner",
    name: "QR Scanner",
    short: "Scan QR codes from your camera or an image.",
    title: "QR Scanner",
    description:
      "Scan QR codes with your camera or from an uploaded image. Decoding happens on your device with jsQR, so the contents never leave your browser.",
    category: "Developer",
    icon: "qr",
    keywords: [
      "qr scanner",
      "scan qr code",
      "qr code reader",
      "qr decoder",
      "read qr from image",
    ],
    steps: [
      "Allow camera access to scan live, or upload a QR image.",
      "The QR contents appear as soon as a code is detected.",
      "Copy the decoded text or link.",
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    short: "Decode a JWT header and payload safely.",
    title: "JWT Decoder",
    description:
      "Decode JSON Web Tokens in your browser. Inspect the header and payload, check the expiry timestamp, and see the raw signature — nothing is sent to a server.",
    category: "Developer",
    icon: "jwt",
    keywords: [
      "jwt decoder",
      "decode jwt",
      "jwt viewer",
      "json web token",
      "jwt payload",
    ],
    steps: [
      "Paste a JWT (header.payload.signature).",
      "We Base64URL-decode the header and payload locally.",
      "Inspect the claims and expiry status.",
    ],
  },
  {
    slug: "diff-checker",
    name: "Diff Checker",
    short: "Compare two blocks of text line by line.",
    title: "Text Diff Checker",
    description:
      "Compare two blocks of text line by line and highlight additions, deletions and unchanged lines. The comparison runs in your browser with no uploads.",
    category: "Developer",
    icon: "diff",
    keywords: [
      "diff checker",
      "text compare",
      "compare text online",
      "difference checker",
      "diff tool",
    ],
    steps: [
      "Paste the original text on the left and the changed text on the right.",
      "Lines are compared locally using a line diff.",
      "Review the added and removed lines.",
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    short: "Test regular expressions and inspect matches.",
    title: "Regex Tester",
    description:
      "Test JavaScript regular expressions against sample text in your browser. Toggle flags, list every match with indices and capture groups, and copy the pattern.",
    category: "Developer",
    icon: "regex",
    keywords: [
      "regex tester",
      "regular expression tester",
      "regex online",
      "test regex",
      "regex matches",
    ],
    steps: [
      "Enter a pattern and toggle the flags you need.",
      "Paste sample text to test against.",
      "Review each match, its index and capture groups.",
    ],
  },
  {
    slug: "css-generators",
    name: "CSS Generators",
    short: "Design box shadows, rounded corners and glass effects.",
    title: "CSS Generators",
    description:
      "Generate CSS for box shadows, border radii and glassmorphism effects with live previews. Tweak the values and copy production-ready CSS in one click.",
    category: "Design",
    icon: "palette",
    keywords: [
      "css box shadow generator",
      "border radius generator",
      "glassmorphism generator",
      "css generator",
      "css glass effect",
    ],
    steps: [
      "Choose Box Shadow, Border Radius or Glassmorphism.",
      "Adjust the sliders and watch the live preview.",
      "Copy the generated CSS into your stylesheet.",
    ],
  },
  {
    slug: "color-tools",
    name: "Color Tools",
    short: "Convert color formats and check WCAG contrast.",
    title: "Color Converter & Contrast Checker",
    description:
      "Convert colors between HEX, RGB and HSL and check WCAG contrast ratios for text and backgrounds. All calculations run instantly in your browser.",
    category: "Design",
    icon: "contrast",
    keywords: [
      "color converter",
      "hex to rgb",
      "rgb to hsl",
      "contrast checker",
      "wcag contrast ratio",
    ],
    steps: [
      "Convert a colour between HEX, RGB and HSL.",
      "Or open the Contrast tab and pick text/background colours.",
      "Check the WCAG AA and AAA results.",
    ],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    short: "Convert length, weight, temperature and more.",
    title: "Unit Converter",
    description:
      "Convert length, weight, temperature, area, volume, speed, time and data units instantly. All calculations run locally in your browser.",
    category: "Utilities",
    icon: "ruler",
    keywords: [
      "unit converter",
      "length converter",
      "weight converter",
      "temperature converter",
      "metric imperial converter",
    ],
    steps: [
      "Pick a category such as Length or Temperature.",
      "Enter a value and choose the source unit.",
      "Every other unit updates instantly.",
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Timestamp Converter",
    short: "Convert Unix timestamps to dates and back.",
    title: "Unix Timestamp Converter",
    description:
      "Convert Unix timestamps in seconds or milliseconds to readable dates and back. See ISO, UTC and local time plus relative time — all in your browser.",
    category: "Utilities",
    icon: "clock",
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "timestamp to date",
      "date to timestamp",
      "epoch to iso",
    ],
    steps: [
      "Paste a timestamp — seconds and milliseconds are detected.",
      "Or pick a date and time to convert back to Unix time.",
      "Copy any of the ISO, UTC or local values.",
    ],
  },
  {
    slug: "text-tools",
    name: "Text Tools",
    short: "Count words, change case and generate placeholder text.",
    title: "Text Tools",
    description:
      "Count words and characters, convert text between upper, lower, title, kebab and camel case, and generate lorem ipsum placeholder text — all client-side.",
    category: "Utilities",
    icon: "text",
    keywords: [
      "word counter",
      "character counter",
      "case converter",
      "lorem ipsum generator",
      "text tools",
    ],
    steps: [
      "Switch between Counter, Case Converter and Lorem Ipsum.",
      "Paste text or choose a case conversion.",
      "Copy the output you need.",
    ],
  },
];

export const NEW_TOOL_BY_SLUG = new Map(NEW_TOOLS.map((tool) => [tool.slug, tool]));
