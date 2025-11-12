
export enum AppView {
  Chatbot = 'CHATBOT',
  ImageAnalyzer = 'IMAGE_ANALYZER',
  StoryGenerator = 'STORY_GENERATOR',
}

export enum MessageAuthor {
  User = 'user',
  Model = 'model',
}

export interface ChatMessage {
  author: MessageAuthor;
  text: string;
}
