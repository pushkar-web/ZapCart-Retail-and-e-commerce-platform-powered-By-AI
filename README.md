
# ⚡ Zapcart AI

> **Next-Gen E-Commerce Platform powered by Google Gemini & Veo**

Zapcart is a cutting-edge e-commerce application that leverages multimodal AI to revolutionize the shopping experience. From real-time voice assistants and visual search to AI-driven seller analytics and dynamic pricing, Zapcart demonstrates the future of retail.

### 🚀 **[Try out our Demo / MVP](https://zapcart-1081348162412.us-west1.run.app)**

---

## ✨ Key Features

### 🛍️ Shopper Experience
*   **Visual Match:** Upload an image to find visually similar products using Gemini's multimodal capabilities.
*   **ZapBot (AI Assistant):** A context-aware chatbot that can search products, track orders, and answer queries using grounding and tool calling.
*   **Live Voice Assistant:** Talk to Zapcart naturally using the Gemini Live API for a hands-free concierge experience.
*   **Gift Genie:** Describe a recipient and occasion, and let AI generate curated gift ideas and write a personalized card.
*   **Lookbook Curator:** Describe a "vibe" (e.g., "Cyberpunk Gamer Room"), and the AI visualizes it and selects matching products from the inventory.
*   **Smart Comparison:** AI-generated comparison matrices analyzing specs, value, and features between selected items.
*   **Gamification:** Earn XP, level up, and unlock rewards (coupons, free shipping) by shopping and completing daily tasks.

### 💼 Seller Dashboard
*   **Strategic Insights:** AI analysis of sales trends and revenue data.
*   **Marketing Studio:** Generate high-converting social media posts and ad copy targeting specific audiences.
*   **Competitor Scout:** Analyze market niches to identify gaps and weaknesses in competitor pricing/strategy.
*   **Customer Persona AI:** Generate detailed profiles of ideal customers based on product categories.
*   **Listing Optimizer:** Turn raw specs into SEO-optimized titles and persuasive descriptions.
*   **Reputation Manager:** Sentiment analysis of customer reviews with actionable business advice.
*   **Inventory Forecast:** AI-predicted stockout risks and reorder recommendations based on sales velocity.
*   **Smart Pricing Engine:** Dynamic price optimization suggestions based on market trends.

### 🎨 Creative Studio
*   **Generative AI:** Create or edit product images and generate promotional videos using **Imagen** and **Veo** models.
*   **View in Room (AR):** Visualize products in your own space by uploading a room photo.

---

## 🛠️ Tech Stack

*   **Frontend:** React 19, TypeScript, Tailwind CSS
*   **AI:** Google GenAI SDK (`@google/genai`)
    *   Models: `gemini-3-flash`, `gemini-3-pro`, `gemini-2.5-flash-image`, `veo-3.1`, `imagen-3`
*   **Visualization:** Recharts (Data analytics), Lucide React (Icons)
*   **State Management:** React Hooks & Local Storage

---

## 🚀 Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/zapcart-ai.git
    cd zapcart-ai
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add your Google Gemini API Key:
    ```env
    API_KEY=your_google_ai_api_key_here
    ```
    *Note: Veo video generation and High-Res Image generation require a billed Google Cloud Project key.*

4.  **Run the application**
    ```bash
    npm start
    ```

---

## 🔮 Future Roadmap

*   **Blockchain Loyalty:** Convert gamification points into on-chain tokens.
*   **Social Shopping:** Multiplayer shopping sessions with shared carts.
*   **AR Try-On:** Live video feed integration for fashion items.

---

© 2024 Zapcart AI. Built for the Google Gemini Developer Competition.
