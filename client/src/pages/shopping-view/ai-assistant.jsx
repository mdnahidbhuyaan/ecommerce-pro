import AiChat from "@/components/ai-assistant/ai-chat";

const AiAssistant = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">AI Shopping Assistant</h1>

          <p className="text-gray-500 mt-2">
            Tell us what you need. Our AI will help you find the right products.
          </p>
        </div>

        <AiChat />
      </div>
    </div>
  );
};

export default AiAssistant;
