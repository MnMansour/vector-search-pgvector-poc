import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

export async function chunkText(text: string, chunkSize: number = 500, chunkOverlap: number = 50): Promise<string[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
    separators: ['\n## ', '\n\n', '\n', ' '],
  });
  return await splitter.splitText(text);
}