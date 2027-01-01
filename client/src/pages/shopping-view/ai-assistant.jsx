import AiChat from "@/components/ai-assistant/ai-chat";

const AiAssistant = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-2 md:p-6">
      <div className="mx-auto max-w-7xl">
        <AiChat />
      </div>
    </div>
  );
};

export default AiAssistant;
