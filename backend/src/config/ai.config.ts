
import { config } from 'dotenv';

// Load environment variables
config();

// --------------------------------------------------
// Environment variable helpers
// --------------------------------------------------

function envString(key: string, fallback: string): string {
  return process.env[key] || fallback;
}

function optionalEnvString(key: string): string | undefined {
  return process.env[key] || undefined;
}

function envInt(key: string, fallback: number): number {
  return Number.parseInt(envString(key, String(fallback)), 10);
}

function envFloat(key: string, fallback: number): number {
  return Number.parseFloat(envString(key, String(fallback)));
}

// Optional environment values
const openaiOrganization = optionalEnvString('OPENAI_ORGANIZATION');
const openaiBaseURL = optionalEnvString('OPENAI_BASE_URL');
const huggingfaceApiKey = optionalEnvString('HUGGINGFACE_API_KEY');

// --------------------------------------------------
// AI Configuration interface
// --------------------------------------------------

export interface AIConfig {
  openai: {
    apiKey: string;
    organization?: string;
    baseURL?: string;
    models: {
      text: string;
      chat: string;
      dimensions: number;
    };
    batch: {
      size: number;
      maxTokens: number;
    };
    rateLimit: {
      requestsPerMinute: number;
      tokensPerMinute: number;
    };
  };
  huggingface: {
    apiKey?: string;
    models: {
      embedding: string;
      classification: string;
      sentiment: string;
    };
  };
  tensorflow: {
    modelPath: string;
    enableGPU: boolean;
    memoryLimit: number;
  };
  processing: {
    batchSize: number;
    maxConcurrency: number;
    timeout: number;
    retryAttempts: number;
  };
  semantic: {
    similarityThreshold: number;
    maxResults: number;
    enableHybridSearch: boolean;
    weightings: {
      semantic: number;
      fullText: number;
      recency: number;
    };
  };
  categorization: {
    confidenceThreshold: number;
    maxCategories: number;
    enableMultiLabel: boolean;
    fallbackToKeywords: boolean;
  };
  sentiment: {
    enableAdvanced: boolean;
    languages: string[];
    aspectBased: boolean;
  };
  recommendations: {
    maxRecommendations: number;
    diversityFactor: number;
    recencyWeight: number;
    popularityWeight: number;
    personalityWeight: number;
    coldStartThreshold: number;
  };
  trending: {
    timeWindows: {
      shortTerm: number;
      mediumTerm: number;
      longTerm: number;
    };
    minMentions: number;
    trendingThreshold: number;
    decayFactor: number;
  };
  quality: {
    minLength: number;
    maxLength: number;
    readabilityWeight: number;
    grammarWeight: number;
    factsWeight: number;
    biasWeight: number;
  };
  duplicate: {
    similarityThreshold: number;
    contentHashEnabled: boolean;
    embeddingEnabled: boolean;
    titleWeight: number;
    contentWeight: number;
  };
}

// --------------------------------------------------
// AI Configuration
// --------------------------------------------------

export const aiConfig: AIConfig = {
  openai: {
    apiKey: envString('OPENAI_API_KEY', ''),

    ...(openaiOrganization ? { organization: openaiOrganization } : {}),
    ...(openaiBaseURL ? { baseURL: openaiBaseURL } : {}),

    models: {
      text: envString(
        'OPENAI_EMBEDDING_MODEL',
        'text-embedding-3-small'
      ),
      chat: envString(
        'OPENAI_CHAT_MODEL',
        'gpt-4o-mini'
      ),
      dimensions: envInt('EMBEDDING_DIMENSIONS', 1536),
    },

    batch: {
      size: envInt('OPENAI_BATCH_SIZE', 50),
      maxTokens: envInt('OPENAI_MAX_TOKENS', 100000),
    },

    rateLimit: {
      requestsPerMinute: envInt('OPENAI_RPM', 3000),
      tokensPerMinute: envInt('OPENAI_TPM', 1000000),
    },
  },

  huggingface: {
    ...(huggingfaceApiKey ? { apiKey: huggingfaceApiKey } : {}),

    models: {
      embedding: 'sentence-transformers/all-MiniLM-L6-v2',
      classification: 'microsoft/DialoGPT-medium',
      sentiment: 'cardiffnlp/twitter-roberta-base-sentiment-latest',
    },
  },

  tensorflow: {
    modelPath: envString('TF_MODEL_PATH', './models'),
    enableGPU: envString('TF_ENABLE_GPU', 'false') === 'true',
    memoryLimit: envInt('TF_MEMORY_LIMIT', 2048),
  },

  processing: {
    batchSize: envInt('AI_BATCH_SIZE', 25),
    maxConcurrency: envInt('AI_MAX_CONCURRENCY', 5),
    timeout: envInt('AI_TIMEOUT', 30000),
    retryAttempts: envInt('AI_RETRY_ATTEMPTS', 3),
  },

  semantic: {
    similarityThreshold: envFloat('SIMILARITY_THRESHOLD', 0.7),
    maxResults: envInt('MAX_SEARCH_RESULTS', 50),
    enableHybridSearch:
      envString('ENABLE_HYBRID_SEARCH', 'true') !== 'false',

    weightings: {
      semantic: envFloat('SEMANTIC_WEIGHT', 0.6),
      fullText: envFloat('FULLTEXT_WEIGHT', 0.3),
      recency: envFloat('RECENCY_WEIGHT', 0.1),
    },
  },

  categorization: {
    confidenceThreshold: envFloat('CATEGORIZATION_THRESHOLD', 0.6),
    maxCategories: envInt('MAX_CATEGORIES', 3),
    enableMultiLabel:
      envString('ENABLE_MULTI_LABEL', 'true') !== 'false',
    fallbackToKeywords:
      envString('FALLBACK_TO_KEYWORDS', 'true') !== 'false',
  },

  sentiment: {
    enableAdvanced:
      envString('ENABLE_ADVANCED_SENTIMENT', 'false') === 'true',

    languages: envString(
      'SENTIMENT_LANGUAGES',
      'en,es,fr,de'
    ).split(','),

    aspectBased:
      envString('ASPECT_BASED_SENTIMENT', 'false') === 'true',
  },

  recommendations: {
    maxRecommendations: envInt('MAX_RECOMMENDATIONS', 20),
    diversityFactor: envFloat('DIVERSITY_FACTOR', 0.3),
    recencyWeight: envFloat('RECENCY_WEIGHT', 0.2),
    popularityWeight: envFloat('POPULARITY_WEIGHT', 0.2),
    personalityWeight: envFloat('PERSONALITY_WEIGHT', 0.6),
    coldStartThreshold: envInt('COLD_START_THRESHOLD', 5),
  },

  trending: {
    timeWindows: {
      shortTerm: envInt('TRENDING_SHORT_TERM', 60),
      mediumTerm: envInt('TRENDING_MEDIUM_TERM', 24),
      longTerm: envInt('TRENDING_LONG_TERM', 7),
    },

    minMentions: envInt('TRENDING_MIN_MENTIONS', 5),
    trendingThreshold: envFloat('TRENDING_THRESHOLD', 2.0),
    decayFactor: envFloat('TRENDING_DECAY_FACTOR', 0.9),
  },

  quality: {
    minLength: envInt('QUALITY_MIN_LENGTH', 100),
    maxLength: envInt('QUALITY_MAX_LENGTH', 50000),
    readabilityWeight: envFloat('READABILITY_WEIGHT', 0.3),
    grammarWeight: envFloat('GRAMMAR_WEIGHT', 0.2),
    factsWeight: envFloat('FACTS_WEIGHT', 0.3),
    biasWeight: envFloat('BIAS_WEIGHT', 0.2),
  },

  duplicate: {
    similarityThreshold: envFloat('DUPLICATE_THRESHOLD', 0.85),

    contentHashEnabled:
      envString('CONTENT_HASH_ENABLED', 'true') !== 'false',

    embeddingEnabled:
      envString('EMBEDDING_DUPLICATE_ENABLED', 'true') !== 'false',

    titleWeight: envFloat('TITLE_WEIGHT', 0.4),
    contentWeight: envFloat('CONTENT_WEIGHT', 0.6),
  },
};

// --------------------------------------------------
// Configuration validation
// --------------------------------------------------

export function validateAIConfig(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Validate OpenAI configuration
  if (!aiConfig.openai.apiKey) {
    errors.push('OPENAI_API_KEY is required');
  }

  if (aiConfig.openai.models.dimensions <= 0) {
    errors.push('EMBEDDING_DIMENSIONS must be greater than 0');
  }

  // Validate processing configuration
  if (aiConfig.processing.batchSize <= 0) {
    errors.push('AI_BATCH_SIZE must be greater than 0');
  }

  if (aiConfig.processing.maxConcurrency <= 0) {
    errors.push('AI_MAX_CONCURRENCY must be greater than 0');
  }

  // Validate semantic search weights
  const totalWeight =
    aiConfig.semantic.weightings.semantic +
    aiConfig.semantic.weightings.fullText +
    aiConfig.semantic.weightings.recency;

  if (Math.abs(totalWeight - 1.0) > 0.01) {
    errors.push('Semantic search weightings must sum to 1.0');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// --------------------------------------------------
// Environment template
// --------------------------------------------------

export const envTemplate = `
# AI/ML Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_ORGANIZATION=your_openai_org_id (optional)
OPENAI_BASE_URL=
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_CHAT_MODEL=gpt-4o-mini
EMBEDDING_DIMENSIONS=1536
OPENAI_BATCH_SIZE=50
OPENAI_MAX_TOKENS=100000
OPENAI_RPM=3000
OPENAI_TPM=1000000

# Hugging Face (optional, for fallback models)
HUGGINGFACE_API_KEY=your_huggingface_token (optional)

# TensorFlow (optional, for local models)
TF_MODEL_PATH=./models
TF_ENABLE_GPU=false
TF_MEMORY_LIMIT=2048

# Processing Configuration
AI_BATCH_SIZE=25
AI_MAX_CONCURRENCY=5
AI_TIMEOUT=30000
AI_RETRY_ATTEMPTS=3

# Semantic Search
SIMILARITY_THRESHOLD=0.7
MAX_SEARCH_RESULTS=50
ENABLE_HYBRID_SEARCH=true
SEMANTIC_WEIGHT=0.6
FULLTEXT_WEIGHT=0.3
RECENCY_WEIGHT=0.1

# Content Categorization
CATEGORIZATION_THRESHOLD=0.6
MAX_CATEGORIES=3
ENABLE_MULTI_LABEL=true
FALLBACK_TO_KEYWORDS=true

# Sentiment Analysis
ENABLE_ADVANCED_SENTIMENT=false
SENTIMENT_LANGUAGES=en,es,fr,de
ASPECT_BASED_SENTIMENT=false

# Recommendations
MAX_RECOMMENDATIONS=20
DIVERSITY_FACTOR=0.3
RECENCY_WEIGHT=0.2
POPULARITY_WEIGHT=0.2
PERSONALITY_WEIGHT=0.6
COLD_START_THRESHOLD=5

# Trending Topics
TRENDING_SHORT_TERM=60
TRENDING_MEDIUM_TERM=24
TRENDING_LONG_TERM=7
TRENDING_MIN_MENTIONS=5
TRENDING_THRESHOLD=2.0
TRENDING_DECAY_FACTOR=0.9

# Quality Analysis
QUALITY_MIN_LENGTH=100
QUALITY_MAX_LENGTH=50000
READABILITY_WEIGHT=0.3
GRAMMAR_WEIGHT=0.2
FACTS_WEIGHT=0.3
BIAS_WEIGHT=0.2

# Duplicate Detection
DUPLICATE_THRESHOLD=0.85
CONTENT_HASH_ENABLED=true
EMBEDDING_DUPLICATE_ENABLED=true
TITLE_WEIGHT=0.4
CONTENT_WEIGHT=0.6
`;
