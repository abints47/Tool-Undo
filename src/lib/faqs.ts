/** Shared FAQ content — used by the <Faq /> component and FAQ JSON-LD. */
export const FAQS = [
  {
    question: "Do I need to create an account to use the tools?",
    answer:
      "No. Every tool runs directly in your browser with no sign-up, no email, and no account required.",
  },
  {
    question: "Is this really free? Are there any hidden costs?",
    answer:
      "Yes, it is 100% free. Since all tools execute client-side right in your browser, there are no cloud processing servers and no extra charges to cover.",
  },
  {
    question: "Will my images and input files leak? Is it secure?",
    answer:
      "No. Your files are never uploaded to any remote server. Everything is processed locally on your device using the browser's Canvas and JavaScript APIs, and it even works completely offline.",
  },
  {
    question: "Can I suggest custom features or new tools?",
    answer:
      "Absolutely. Just click the 'Suggest a Tool' button on the dashboard and share your idea. We regularly build new utilities based on community requests.",
  },
  {
    question: "Is the source code open to the public?",
    answer:
      "Yes. The project is fully open-source. You can check out the GitHub repo, fork it, fix bugs, or add your own features.",
  },
] as const;
