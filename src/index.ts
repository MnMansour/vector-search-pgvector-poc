import fs from 'fs/promises';
import path from 'path';
import { pool, setupDatabase } from './db.js';
import { getEmbedding } from './embedding.js';
import { chunkText } from './chunker.js';

export interface SearchResult {
  id: number;
  content: string;
  similarityPercentage: string;
}

async function ingestDocument(filePath: string): Promise<void> {
  console.log(`[1/3] Reading document: ${filePath}...`);
  const rawText = await fs.readFile(filePath, 'utf-8');

  console.log('[2/3] Splitting into chunks...');
  const chunks = await chunkText(rawText);
  console.log(`      Generated ${chunks.length} chunks.`);

  console.log('[3/3] Generating Embeddings & Storing in PostgreSQL...');
  const client = await pool.connect();
  try {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const vector = await getEmbedding(chunk);
      const vectorString = `[${vector.join(',')}]`;

      await client.query(
        'INSERT INTO runbook_embeddings (content, embedding) VALUES ($1, $2::vector)',
        [chunk, vectorString]
      );
      console.log(`      Ingested Chunk ${i + 1}/${chunks.length}`);
    }
  } finally {
    client.release();
  }
}

async function semanticSearch(query: string, limit: number = 1): Promise<SearchResult[]> {
  const queryVector = await getEmbedding(query);
  const vectorString = `[${queryVector.join(',')}]`;

  const searchQuery = `
    SELECT 
      id,
      content,
      (1 - (embedding <=> $1::vector)) AS similarity
    FROM runbook_embeddings
    ORDER BY embedding <=> $1::vector ASC
    LIMIT $2;
  `;

  const result = await pool.query(searchQuery, [vectorString, limit]);

  return result.rows.map((row) => ({
    id: row.id,
    content: row.content,
    similarityPercentage: (parseFloat(row.similarity) * 100).toFixed(2) + '%',
  }));
}

async function main(): Promise<void> {
  console.log('=====================================================');
  console.log('       SEMANTIC VECTOR SEARCH PIPELINE (POC)         ');
  console.log('=====================================================\n');

  try {
    await setupDatabase();
    const samplePath = path.join(process.cwd(), 'sample-runbook.txt');
    await ingestDocument(samplePath);

    const testQuery = "What steps should I take if database connections run out?";
    console.log(`\nExecuting Query: "${testQuery}"\n`);
    
    const results = await semanticSearch(testQuery, 1);
    
    console.log(`Top Result (${results[0].similarityPercentage} Match):`);
    console.log('--------------------------------------------------');
    console.log(results[0].content);
    console.log('--------------------------------------------------');

  } catch (error) {
    console.error('Execution error:', error);
  } finally {
    await pool.end();
  }
}

main();