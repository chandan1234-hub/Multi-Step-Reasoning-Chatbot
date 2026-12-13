import { prisma } from "./prisma.config.js";
import { saveConversation,getConversationHistory } from "../modules/chat/chat.service.js";


async function testConversation() {
    let conversationId;

    try {
        // test case 1: create a new conversation and save the first message

        const firstMessageResult = await saveConversation({
            userMessage: "can you explain me what is JavaScript?",
            assistantMessage:"Javascript is a programming language"
        })
        conversationId = firstMessageResult.conversationId;
        console.log("Test case 1: New conversation created with ID:", conversationId);

        let messages = await prisma.Message.findMany({
            where: { conversationId },
            orderBy: [{ createdAt: 'asc' }, { id: "asc" }],
        });
        console.log("Messages in the conversation:", messages);

        // test case 2: continue the conversation by saving a second message
        const secondMessageResult = await saveConversation({
            conversationId,
            userMessage: "what is the methods and classes in it?",
            assistantMessage:"Classes are templates for creating objects, while methods are functions defined inside objects or classes."
        });
        console.log("Test case 2: Second message saved in conversation:", secondMessageResult.conversationId);
        messages = await prisma.Message.findMany({
            where: { conversationId },
            orderBy: [{ createdAt: 'asc' }, { id: "asc" }],
        });
        console.log("Messages in the conversation after second message:", messages);

        // test 3 : try a converstation with a non-existing conversationId
        try {
            await saveConversation({
                conversationId: -1,
                 userMessage: "What is RAG?",
                assistantMessage: "RAG stands for Retrieval-Augmented Generation.",
            });

            throw new Error("Test case 3 failed: Expected an error for non-existing conversationId");
        } catch (error) {
            if (error.statusCode === 404) {
                console.log("Test case 3: Correctly handled non-existing conversationId with error:", error.message);
            } else {
                throw new Error("Test case 3 failed: Unexpected error for non-existing conversationId");
            }
        }
        // test4 : retrieve conversation history

        const history = await getConversationHistory({
            conversationId,
            limit:10
        })
        console.log("Test 4: Retrieved conversation history:", history);
    } catch (error) {
        console.error("Error during test conversation:", error);
    } finally {
        if (conversationId !== undefined) {
            await prisma.conversation.delete({
                where: { id: conversationId }
            });
            console.log("Cleaned up test conversation with ID:", conversationId);
        }
        await prisma.$disconnect();
    }
}

testConversation()