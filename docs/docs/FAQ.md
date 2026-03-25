# Frequently Asked Questions (FAQ)

## Models and Setup

??? question "What are the best models for exxede.diy?"
For the best experience with exxede.diy, we recommend using the following models:

    - **Claude 3.5 Sonnet (old)**: Best overall coder, providing excellent results across all use cases
    - **Gemini 2.0 Flash**: Exceptional speed while maintaining good performance
    - **GPT-4o**: Strong alternative to Claude 3.5 Sonnet with comparable capabilities
    - **DeepSeekCoder V3**: Best open source model (available through OpenRouter, DeepSeek API, or self-hosted)
    - **DeepSeekCoder V2 236b**: available through OpenRouter, DeepSeek API, or self-hosted
    - **Qwen 2.5 Coder 32b**: Best model for self-hosting with reasonable hardware requirements

    !!! warning
        Models with less than 7b parameters typically lack the capability to properly interact with exxede!

## Best Practices

??? question "How do I get the best results with exxede.diy?" - **Be specific about your stack**:  
 Mention the frameworks or libraries you want to use (e.g., Astro, Tailwind, ShadCN) in your initial prompt. This ensures that exxede.diy scaffolds the project according to your preferences.

    - **Use the enhance prompt icon**:
      Before sending your prompt, click the *enhance* icon to let the AI refine your prompt. You can edit the suggested improvements before submitting.

    - **Scaffold the basics first, then add features**:
      Ensure the foundational structure of your application is in place before introducing advanced functionality. This helps exxede.diy establish a solid base to build on.

    - **Batch simple instructions**:
      Combine simple tasks into a single prompt to save time and reduce API credit consumption. For example:
      *"Change the color scheme, add mobile responsiveness, and restart the dev server."*

    - **Use website templates**:
      Start projects quickly with our professional templates for popular website types including e-commerce, social media, blogs, search engines, and more.

    - **Leverage ChatSettings**:
      Access the unified settings panel for language switching, design palette customization, and context management in one convenient location.

## Website Templates

??? question "What website templates are available?"
    Exxede.diy includes 10+ professional templates for rapid project creation:

    - **E-commerce**: Modern online stores with product catalogs and shopping carts
    - **Social Media**: User profiles, posts feed, and real-time interactions  
    - **Blog**: Clean typography with featured posts and newsletter integration
    - **Search Engine**: Centered interface with voice search and dark mode
    - **News & Media**: Breaking news tickers, article grids, and video sections
    - **Educational**: Course management and student portals
    - **Portfolio**: Project showcases and responsive galleries
    - **Entertainment**: Media streaming and event listings
    - **Business**: Corporate pages and service catalogs
    - **AI-Powered**: Chatbots and recommendation engines

    Each template includes:
    - Modern React/Next.js architecture
    - TypeScript support
    - Responsive design with Tailwind CSS
    - Framer Motion animations
    - SEO optimization

??? question "How do I use website templates?"
    You can access templates through the enhanced file operations system or programmatically:

    ```typescript
    import { createProjectFromTemplate } from '~/lib/stores/file-templates'

    const files = createProjectFromTemplate('social-media-website', {
      projectName: 'My Social Platform'
    })
    ```

    Templates support variable substitution using `{{projectName}}` syntax and include complete project scaffolding with dependencies.

??? question "Can I customize the templates?"
    Yes! Templates serve as starting points that you can fully customize:

    - Modify color schemes using the design palette in ChatSettings
    - Add or remove components as needed
    - Integrate additional libraries and frameworks
    - Adapt the responsive breakpoints and layouts

## Enhanced UI Features

??? question "What is the ChatSettings component?"
    ChatSettings is a unified control panel that consolidates:

    - **Language Toggle**: Switch between Spanish and English
    - **Design Palette**: Access color scheme customization
    - **Context Management**: Reset conversation context for new tasks

    Access it through the gear icon with color indicators in the chat interface.

??? question "How does the design palette work?"
    The design palette allows real-time customization of your project's color scheme:

    - Choose from predefined color palettes
    - See live previews of color changes
    - Automatically applies to components using CSS variables
    - Integrates with the `exxede-elements-*` theming system

## Project Information

??? question "How do I contribute to exxede.diy?"
Check out our [Contribution Guide](CONTRIBUTING.md) for more details on how to get involved!

??? question "What are the future plans for exxede.diy?"
Visit our [Roadmap](https://roadmap.sh/r/ottodev-roadmap-2ovzo) for the latest updates.  
 New features and improvements are on the way!

??? question "Why are there so many open issues/pull requests?"
exxede.diy began as a small showcase project on @ColeMedin's YouTube channel to explore editing open-source projects with local LLMs. However, it quickly grew into a massive community effort!

    We're forming a team of maintainers to manage demand and streamline issue resolution. The maintainers are rockstars, and we're also exploring partnerships to help the project thrive.

## Model Comparisons

??? question "How do local LLMs compare to larger models like Claude 3.5 Sonnet for exxede.diy?"
While local LLMs are improving rapidly, larger models like GPT-4o, Claude 3.5 Sonnet, and DeepSeek Coder V2 236b still offer the best results for complex applications. Our ongoing focus is to improve prompts, agents, and the platform to better support smaller local LLMs.

## Troubleshooting

??? error "There was an error processing this request"
This generic error message means something went wrong. Check both:

    - The terminal (if you started the app with Docker or `pnpm`).

    - The developer console in your browser (press `F12` or right-click > *Inspect*, then go to the *Console* tab).

??? error "x-api-key header missing"
This error is sometimes resolved by restarting the Docker container.  
 If that doesn't work, try switching from Docker to `pnpm` or vice versa. We're actively investigating this issue.

??? error "Blank preview when running the app"
A blank preview often occurs due to hallucinated bad code or incorrect commands.  
 To troubleshoot:

    - Check the developer console for errors.

    - Remember, previews are core functionality, so the app isn't broken! We're working on making these errors more transparent.

??? error "Everything works, but the results are bad"
Local LLMs like Qwen-2.5-Coder are powerful for small applications but still experimental for larger projects. For better results, consider using larger models like

    - GPT-4o
    - Claude 3.5 Sonnet
    - DeepSeek Coder V2 236b

??? error "Received structured exception #0xc0000005: access violation"
If you are getting this, you are probably on Windows. The fix is generally to update the [Visual C++ Redistributable](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist?view=msvc-170)

??? error "Miniflare or Wrangler errors in Windows"
You will need to make sure you have the latest version of Visual Studio C++ installed (14.40.33816), more information here <a href="https://github.com/stackblitz-labs/bolt.diy/issues/19">Github Issues</a>

---

## Get Help & Support

!!! tip "Community Support"
[Join the bolt.diy Community](https://thinktank.ottomator.ai/c/bolt-diy/17){target=\_blank} for discussions and help

!!! bug "Report Issues"
[Open an Issue](https://github.com/stackblitz-labs/bolt.diy/issues/19){target=\_blank} in our GitHub Repository
