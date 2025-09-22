// src/utils/performanceOptimizations.js
// Performance optimization utilities for Phase 3

// Feature flags for safety
export const PERFORMANCE_FLAGS = {
  ENABLE_BATCH_REGENERATION: true,
  ENABLE_PROMPT_CACHING: true,
  ENABLE_PARALLEL_PROCESSING: false, // Phase 4: Disabled by default for safety
  ENABLE_PARALLEL_PREPARATION: true, // Enable parallel preparation
  ENABLE_ENHANCED_ERROR_HANDLING: true,
  // Phase 5: Advanced caching flags
  ENABLE_SMART_CACHE_INVALIDATION: true,
  ENABLE_CACHE_WARMING: false, // Disabled by default for safety
  ENABLE_ADAPTIVE_CACHE_SIZING: true,
  ENABLE_CACHE_ANALYTICS: true,
  DEBUG_PERFORMANCE: false
};

// =============================================================================
// CLASS DEFINITIONS - All classes defined before usage
// =============================================================================

// Prompt cache for similar prompts - ENHANCED with smart invalidation
class PromptCache {
  constructor() {
    this.cache = new Map();
    this.maxSize = 50;
    this.hitCount = 0;
    this.missCount = 0;
    // Phase 5: Enhanced caching features
    this.accessPatterns = new Map(); // Track access frequency
    this.semanticSimilarity = new Map(); // Track similar prompts
    this.lastCleanup = Date.now();
    this.cleanupInterval = 300000; // 5 minutes
  }

  generateKey(prompt, model, maxTokens) {
    // Create a simple hash of the prompt for caching
    const promptHash = this.simpleHash(prompt);
    return `${promptHash}_${model}_${maxTokens}`;
  }

  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  get(prompt, model, maxTokens) {
    // Phase 5: Smart cache cleanup before operations
    this.performSmartCleanup();

    const key = this.generateKey(prompt, model, maxTokens);

    // Check exact match first
    if (this.cache.has(key)) {
      const cached = this.cache.get(key);
      if (this.isCacheEntryValid(cached)) {
        this.recordAccess(key);
        this.hitCount++;
        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log(`🎯 Cache HIT for ${key.substring(0, 8)}...`);
        }
        return cached.data;
      } else {
        this.invalidateEntry(key);
      }
    }

    // Phase 5: Check for semantic similarity if smart invalidation enabled
    if (PERFORMANCE_FLAGS.ENABLE_SMART_CACHE_INVALIDATION) {
      const similarKey = this.findSemanticMatch(prompt, model, maxTokens);
      if (similarKey) {
        const cached = this.cache.get(similarKey);
        if (this.isCacheEntryValid(cached)) {
          this.recordAccess(similarKey);
          this.hitCount++;
          if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
            console.log(`🧠 Semantic cache HIT for ${similarKey.substring(0, 8)}...`);
          }
          return cached.data;
        }
      }
    }

    this.missCount++;
    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`❌ Cache MISS for ${key.substring(0, 8)}...`);
    }
    return null;
  }

  set(prompt, model, maxTokens, data) {
    const key = this.generateKey(prompt, model, maxTokens);

    // Phase 5: Adaptive cache sizing and smart eviction
    if (this.cache.size >= this.maxSize) {
      this.evictLeastRelevant();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccess: Date.now()
    });

    // Phase 5: Track semantic relationships
    if (PERFORMANCE_FLAGS.ENABLE_SMART_CACHE_INVALIDATION) {
      this.trackSemanticRelationship(prompt, key);
    }

    this.recordAccess(key);

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`💾 Cached ${key.substring(0, 8)}...`);
    }
  }

  // Phase 5: Enhanced cache management methods
  isCacheEntryValid(cached) {
    if (!cached || !cached.timestamp) return false;

    // Dynamic TTL based on cache pressure and access patterns
    const baseTTL = 300000; // 5 minutes base
    const accessBonus = cached.accessCount ? Math.min(cached.accessCount * 60000, 300000) : 0; // Up to 5 extra minutes
    const ttl = baseTTL + accessBonus;

    return Date.now() - cached.timestamp < ttl;
  }

  recordAccess(key) {
    if (!this.accessPatterns.has(key)) {
      this.accessPatterns.set(key, 0);
    }
    this.accessPatterns.set(key, this.accessPatterns.get(key) + 1);

    // Update cache entry access info
    const cached = this.cache.get(key);
    if (cached) {
      cached.accessCount = (cached.accessCount || 1) + 1;
      cached.lastAccess = Date.now();
    }
  }

  invalidateEntry(key) {
    this.cache.delete(key);
    this.accessPatterns.delete(key);

    // Clean up semantic relationships
    for (const [promptKey, relatedKeys] of this.semanticSimilarity) {
      const updatedKeys = relatedKeys.filter(k => k !== key);
      if (updatedKeys.length === 0) {
        this.semanticSimilarity.delete(promptKey);
      } else {
        this.semanticSimilarity.set(promptKey, updatedKeys);
      }
    }
  }

  evictLeastRelevant() {
    if (!PERFORMANCE_FLAGS.ENABLE_ADAPTIVE_CACHE_SIZING) {
      // Simple LRU eviction
      const oldestKey = this.cache.keys().next().value;
      this.invalidateEntry(oldestKey);
      return;
    }

    // Smart eviction based on relevance score
    let leastRelevantKey = null;
    let lowestScore = Infinity;

    for (const [key, cached] of this.cache) {
      const accessFreq = this.accessPatterns.get(key) || 0;
      const age = Date.now() - cached.timestamp;
      const recency = cached.lastAccess ? Date.now() - cached.lastAccess : age;

      // Lower score = more likely to be evicted
      const relevanceScore = (accessFreq * 1000) - (age / 1000) - (recency / 2000);

      if (relevanceScore < lowestScore) {
        lowestScore = relevanceScore;
        leastRelevantKey = key;
      }
    }

    if (leastRelevantKey) {
      this.invalidateEntry(leastRelevantKey);
      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`🗑️ Evicted least relevant cache entry: ${leastRelevantKey.substring(0, 8)}...`);
      }
    }
  }

  findSemanticMatch(prompt, model, maxTokens) {
    const promptKeywords = this.extractKeywords(prompt);
    let bestMatch = null;
    let highestSimilarity = 0.7; // Minimum similarity threshold

    for (const [key, relatedKeys] of this.semanticSimilarity) {
      if (relatedKeys.some(relatedKey => {
        const cached = this.cache.get(relatedKey);
        return cached && cached.model === model && cached.maxTokens === maxTokens;
      })) {
        const similarity = this.calculateSimilarity(promptKeywords, key);
        if (similarity > highestSimilarity) {
          highestSimilarity = similarity;
          bestMatch = relatedKeys[0]; // Return the first related key
        }
      }
    }

    return bestMatch;
  }

  trackSemanticRelationship(prompt, key) {
    const keywords = this.extractKeywords(prompt);
    const keywordKey = keywords.slice(0, 5).join('|'); // Use first 5 keywords as relationship key

    if (!this.semanticSimilarity.has(keywordKey)) {
      this.semanticSimilarity.set(keywordKey, []);
    }

    const relatedKeys = this.semanticSimilarity.get(keywordKey);
    if (!relatedKeys.includes(key)) {
      relatedKeys.push(key);
      // Keep only the most recent 3 similar prompts
      if (relatedKeys.length > 3) {
        relatedKeys.shift();
      }
    }
  }

  extractKeywords(prompt) {
    // Simple keyword extraction (can be enhanced with NLP)
    return prompt
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)
      .filter((word, index, self) => self.indexOf(word) === index);
  }

  calculateSimilarity(keywords1, keywords2) {
    const set1 = new Set(keywords1);
    const set2 = new Set(keywords2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);

    return intersection.size / union.size; // Jaccard similarity
  }

  performSmartCleanup() {
    const now = Date.now();
    if (now - this.lastCleanup < this.cleanupInterval) return;

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log('🧹 Performing smart cache cleanup...');
    }

    // Remove expired entries
    const expiredKeys = [];
    for (const [key, cached] of this.cache) {
      if (!this.isCacheEntryValid(cached)) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => this.invalidateEntry(key));

    // Adaptive cache sizing based on memory pressure
    if (PERFORMANCE_FLAGS.ENABLE_ADAPTIVE_CACHE_SIZING) {
      this.adjustCacheSize();
    }

    this.lastCleanup = now;

    if (expiredKeys.length > 0 && PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`🧹 Cleaned up ${expiredKeys.length} expired cache entries`);
    }
  }

  adjustCacheSize() {
    const hitRate = this.getStats().hitRate;
    const currentSize = this.cache.size;

    // Increase cache size if hit rate is high and we have room to grow
    if (parseFloat(hitRate) > 80 && currentSize < 100) {
      this.maxSize = Math.min(this.maxSize + 10, 100);
      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`📈 Increased cache size to ${this.maxSize}`);
      }
    }
    // Decrease cache size if hit rate is low
    else if (parseFloat(hitRate) < 30 && currentSize > 20) {
      this.maxSize = Math.max(this.maxSize - 5, 20);
      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`📉 Decreased cache size to ${this.maxSize}`);
      }
    }
  }

  getStats() {
    const total = this.hitCount + this.missCount;
    const hitRate = total > 0 ? (this.hitCount / total * 100).toFixed(1) : 0;

    // Phase 5: Enhanced statistics
    const avgAccessFrequency = Array.from(this.accessPatterns.values())
      .reduce((sum, freq) => sum + freq, 0) / Math.max(this.accessPatterns.size, 1);

    const cacheEfficiency = this.calculateCacheEfficiency();

    return {
      hits: this.hitCount,
      misses: this.missCount,
      hitRate: `${hitRate}%`,
      size: this.cache.size,
      maxSize: this.maxSize,
      avgAccessFrequency: avgAccessFrequency.toFixed(1),
      semanticRelationships: this.semanticSimilarity.size,
      cacheEfficiency: `${cacheEfficiency}%`,
      lastCleanup: new Date(this.lastCleanup).toISOString()
    };
  }

  calculateCacheEfficiency() {
    if (this.cache.size === 0) return 0;

    let totalRelevance = 0;
    for (const [key, cached] of this.cache) {
      const accessFreq = this.accessPatterns.get(key) || 0;
      const age = Date.now() - cached.timestamp;
      const recencyWeight = Math.max(0, 1 - age / 600000); // Decay over 10 minutes
      totalRelevance += accessFreq * recencyWeight;
    }

    return Math.min(100, (totalRelevance / this.cache.size) * 10).toFixed(1);
  }

  clear() {
    this.cache.clear();
    this.hitCount = 0;
    this.missCount = 0;
  }
}

// Cache analytics and monitoring system - MOVED UP to fix initialization order
export class CacheAnalytics {
  constructor() {
    this.metrics = {
      cacheHits: 0,
      cacheMisses: 0,
      semanticHits: 0,
      cacheSize: 0,
      averageTTL: 0,
      evictionCount: 0,
      warmingSuccess: 0,
      warmingFailures: 0
    };
    this.history = [];
    this.maxHistorySize = 100;
    this.alerts = [];
  }

  recordCacheHit(isSemantic = false) {
    this.metrics.cacheHits++;
    if (isSemantic) {
      this.metrics.semanticHits++;
    }
    this.recordMetric('cache_hit', { semantic: isSemantic });
  }

  recordCacheMiss() {
    this.metrics.cacheMisses++;
    this.recordMetric('cache_miss');
  }

  recordCacheEviction(reason = 'lru') {
    this.metrics.evictionCount++;
    this.recordMetric('eviction', { reason });
  }

  recordWarmingAttempt(success = true) {
    if (success) {
      this.metrics.warmingSuccess++;
    } else {
      this.metrics.warmingFailures++;
    }
    this.recordMetric('warming_attempt', { success });
  }

  recordMetric(type, metadata = {}) {
    const entry = {
      timestamp: Date.now(),
      type,
      metadata,
      cacheStats: promptCache.getStats()
    };

    this.history.push(entry);

    // Keep history size manageable
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }

    // Analyze for potential issues
    this.analyzeForAlerts(entry);
  }

  analyzeForAlerts(entry) {
    const stats = entry.cacheStats;

    // Low hit rate alert
    if (parseFloat(stats.hitRate) < 20 && this.history.length > 10) {
      this.createAlert('low_hit_rate', `Cache hit rate is ${stats.hitRate}`, 'warning');
    }

    // High memory usage alert
    if (stats.size > stats.maxSize * 0.9) {
      this.createAlert('high_memory_usage', `Cache using 90%+ of allocated space`, 'warning');
    }

    // Low efficiency alert
    if (parseFloat(stats.cacheEfficiency) < 30) {
      this.createAlert('low_efficiency', `Cache efficiency is ${stats.cacheEfficiency}`, 'info');
    }
  }

  createAlert(type, message, severity = 'info') {
    const alert = {
      id: Date.now(),
      type,
      message,
      severity,
      timestamp: Date.now(),
      resolved: false
    };

    this.alerts.push(alert);

    // Keep only recent alerts
    if (this.alerts.length > 20) {
      this.alerts = this.alerts.filter(a => !a.resolved).slice(-10);
    }

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`🚨 Cache Alert [${severity}]: ${message}`);
    }
  }

  getPerformanceReport() {
    const stats = promptCache.getStats();
    const totalRequests = this.metrics.cacheHits + this.metrics.cacheMisses;
    const overallHitRate = totalRequests > 0 ? (this.metrics.cacheHits / totalRequests * 100).toFixed(1) : 0;

    return {
      summary: {
        overallHitRate: `${overallHitRate}%`,
        semanticHitRate: this.metrics.cacheHits > 0 ?
          ((this.metrics.semanticHits / this.metrics.cacheHits) * 100).toFixed(1) : 0,
        cacheUtilization: `${(stats.size / stats.maxSize * 100).toFixed(1)}%`,
        totalEntries: stats.size,
        maxEntries: stats.maxSize
      },
      performance: {
        averageAccessFrequency: stats.avgAccessFrequency,
        cacheEfficiency: stats.cacheEfficiency,
        semanticRelationships: stats.semanticRelationships
      },
      health: {
        warmingSuccessRate: this.metrics.warmingSuccess + this.metrics.warmingFailures > 0 ?
          ((this.metrics.warmingSuccess / (this.metrics.warmingSuccess + this.metrics.warmingFailures)) * 100).toFixed(1) : 0,
        evictionRate: this.metrics.evictionCount,
        activeAlerts: this.alerts.filter(a => !a.resolved).length
      },
      trends: this.getTrends(),
      recommendations: this.getRecommendations()
    };
  }

  getTrends() {
    if (this.history.length < 10) return { insufficientData: true };

    const recent = this.history.slice(-10);
    const older = this.history.slice(-20, -10);

    const recentHitRate = this.calculateHitRate(recent);
    const olderHitRate = this.calculateHitRate(older);

    const recentEfficiency = this.calculateAverageEfficiency(recent);
    const olderEfficiency = this.calculateAverageEfficiency(older);

    return {
      hitRate: {
        current: recentHitRate,
        change: recentHitRate - olderHitRate,
        trend: recentHitRate > olderHitRate ? 'improving' : 'declining'
      },
      efficiency: {
        current: recentEfficiency,
        change: recentEfficiency - olderEfficiency,
        trend: recentEfficiency > olderEfficiency ? 'improving' : 'declining'
      }
    };
  }

  calculateHitRate(entries) {
    const hits = entries.filter(e => e.type === 'cache_hit').length;
    const total = entries.filter(e => e.type === 'cache_hit' || e.type === 'cache_miss').length;
    return total > 0 ? (hits / total * 100).toFixed(1) : 0;
  }

  calculateAverageEfficiency(entries) {
    const efficiencies = entries.map(e => parseFloat(e.cacheStats.cacheEfficiency)).filter(e => !isNaN(e));
    return efficiencies.length > 0 ?
      (efficiencies.reduce((sum, e) => sum + e, 0) / efficiencies.length).toFixed(1) : 0;
  }

  getRecommendations() {
    const stats = promptCache.getStats();
    const recommendations = [];

    // Cache size recommendations
    const utilization = stats.size / stats.maxSize;
    if (utilization > 0.8) {
      recommendations.push({
        type: 'cache_size',
        priority: 'high',
        message: 'Consider increasing cache size to reduce evictions'
      });
    } else if (utilization < 0.3 && parseFloat(stats.hitRate) > 50) {
      recommendations.push({
        type: 'cache_size',
        priority: 'low',
        message: 'Cache size could be reduced to save memory'
      });
    }

    // TTL recommendations
    if (parseFloat(stats.cacheEfficiency) < 40) {
      recommendations.push({
        type: 'ttl',
        priority: 'medium',
        message: 'Consider reducing TTL to improve cache freshness'
      });
    }

    // Warming recommendations
    if (PERFORMANCE_FLAGS.ENABLE_CACHE_WARMING && this.metrics.warmingSuccess === 0) {
      recommendations.push({
        type: 'warming',
        priority: 'medium',
        message: 'Cache warming is enabled but not successful. Review patterns.'
      });
    }

    return recommendations;
  }

  exportMetrics() {
    return {
      timestamp: Date.now(),
      metrics: this.metrics,
      history: this.history,
      alerts: this.alerts,
      report: this.getPerformanceReport()
    };
  }

  reset() {
    this.metrics = {
      cacheHits: 0,
      cacheMisses: 0,
      semanticHits: 0,
      cacheSize: 0,
      averageTTL: 0,
      evictionCount: 0,
      warmingSuccess: 0,
      warmingFailures: 0
    };
    this.history = [];
    this.alerts = [];
  }
}

// Global prompt cache instance
export const promptCache = new PromptCache();

// =============================================================================
// PHASE 5: ADVANCED CACHING UTILITIES
// =============================================================================

// Cache warming and pre-fetching system
export class CacheWarmer {
  constructor() {
    this.warmupQueue = [];
    this.isWarming = false;
    this.maxConcurrentWarmup = 2;
    this.preFetchPatterns = new Map();
  }

  // Analyze usage patterns and pre-warm cache
  async analyzeAndWarmCache() {
    if (!PERFORMANCE_FLAGS.ENABLE_CACHE_WARMING) return;

    console.log('🔥 Starting cache warming analysis...');

    // Analyze common patterns from cache stats
    const stats = promptCache.getStats();

    if (parseFloat(stats.hitRate) > 60) {
      // High hit rate indicates good patterns, pre-warm similar prompts
      await this.warmHighValuePatterns();
    }
  }

  async warmHighValuePatterns() {
    // Simulate warming based on common business outreach patterns
    const warmupPrompts = [
      {
        type: 'email',
        template: 'You are a {role} at {company} reaching out to {prospect} about business challenges',
        variations: ['professional', 'friendly', 'formal', 'casual']
      },
      {
        type: 'subject',
        template: 'Re: {prospect_company} business opportunities',
        variations: ['innovation', 'growth', 'efficiency', 'technology']
      },
      {
        type: 'linkedin',
        template: 'Professional connection request for {prospect} at {prospect_company}',
        variations: ['networking', 'partnership', 'collaboration']
      }
    ];

    for (const pattern of warmupPrompts) {
      for (const variation of pattern.variations) {
        const prompt = pattern.template
          .replace('{role}', 'Business Development Manager')
          .replace('{company}', 'TechCorp')
          .replace('{prospect}', 'Decision Maker')
          .replace('{prospect_company}', 'TargetCorp');

        // Add to warmup queue
        this.warmupQueue.push({
          prompt,
          type: pattern.type,
          variation,
          priority: this.calculateWarmupPriority(pattern.type, variation)
        });
      }
    }

    await this.processWarmupQueue();
  }

  calculateWarmupPriority(type, variation) {
    const priorityMap = {
      'email': 3,
      'subject': 2,
      'linkedin': 1
    };
    return priorityMap[type] || 1;
  }

  async processWarmupQueue() {
    if (this.isWarming || this.warmupQueue.length === 0) return;

    this.isWarming = true;
    console.log(`🔥 Warming up ${this.warmupQueue.length} cache entries...`);

    // Process in batches to avoid overwhelming the system
    const batchSize = this.maxConcurrentWarmup;
    for (let i = 0; i < this.warmupQueue.length; i += batchSize) {
      const batch = this.warmupQueue.slice(i, i + batchSize);
      await this.warmupBatch(batch);

      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.warmupQueue = [];
    this.isWarming = false;

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log('✅ Cache warming completed');
    }
  }

  async warmupBatch(batch) {
    const warmupPromises = batch.map(async (item) => {
      try {
        // Simulate cache warming by pre-generating common prompt variations
        const mockData = {
          content: `Pre-warmed ${item.type} content for ${item.variation} tone`,
          timestamp: Date.now(),
          type: item.type,
          variation: item.variation
        };

        // Add to cache
        promptCache.set(item.prompt, 'warmup-model', 500, mockData);

        return { success: true, item };
      } catch (error) {
        console.warn(`⚠️ Failed to warm up cache item:`, error);
        return { success: false, item, error };
      }
    });

    return await Promise.allSettled(warmupPromises);
  }

  // Predictive pre-fetching based on user behavior
  predictAndPrefetch(currentContext) {
    if (!PERFORMANCE_FLAGS.ENABLE_CACHE_WARMING) return;

    const { companyName, industry, userRole } = currentContext;

    // Pre-fetch likely related companies in same industry
    this.prefetchIndustryPatterns(industry);

    // Pre-fetch common role-based patterns
    this.prefetchRolePatterns(userRole);
  }

  prefetchIndustryPatterns(industry) {
    if (!industry) return;

    const commonPatterns = [
      `Business challenges in ${industry} industry`,
      `Technology trends in ${industry}`,
      `Market opportunities for ${industry} companies`,
      `Competitive landscape in ${industry}`
    ];

    commonPatterns.forEach(pattern => {
      const key = this.generatePrefetchKey(pattern, 'industry-research');
      if (!this.preFetchPatterns.has(key)) {
        this.preFetchPatterns.set(key, {
          pattern,
          type: 'industry-research',
          timestamp: Date.now(),
          priority: 2
        });
      }
    });
  }

  prefetchRolePatterns(userRole) {
    if (!userRole) return;

    const rolePatterns = [
      `Professional email from ${userRole}`,
      `Business development outreach by ${userRole}`,
      `Strategic partnership inquiry from ${userRole}`,
      `Value proposition communication by ${userRole}`
    ];

    rolePatterns.forEach(pattern => {
      const key = this.generatePrefetchKey(pattern, 'role-based');
      if (!this.preFetchPatterns.has(key)) {
        this.preFetchPatterns.set(key, {
          pattern,
          type: 'role-based',
          timestamp: Date.now(),
          priority: 1
        });
      }
    });
  }

  generatePrefetchKey(pattern, type) {
    return `${type}:${pattern.substring(0, 50)}${pattern.length > 50 ? '...' : ''}`;
  }

  getWarmupStats() {
    return {
      queueLength: this.warmupQueue.length,
      isWarming: this.isWarming,
      prefetchPatterns: this.preFetchPatterns.size,
      maxConcurrent: this.maxConcurrentWarmup
    };
  }
}

// Global cache warmer instance
export const cacheWarmer = new CacheWarmer();

// Global cache analytics instance - now properly defined
export const cacheAnalytics = new CacheAnalytics();

// Batch regeneration optimizer
export class BatchRegenerationOptimizer {
  constructor() {
    this.batchQueue = [];
    this.isProcessing = false;
    this.maxBatchSize = 3;
    this.batchDelay = 100; // ms between batches
  }

  addToBatch(regenerationRequest) {
    return new Promise((resolve, reject) => {
      this.batchQueue.push({
        ...regenerationRequest,
        resolve,
        reject
      });

      if (!this.isProcessing) {
        this.processBatch();
      }
    });
  }

  async processBatch() {
    if (this.batchQueue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;

    // Take a batch of requests
    const batch = this.batchQueue.splice(0, Math.min(this.maxBatchSize, this.batchQueue.length));

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`🚀 Processing batch of ${batch.length} regeneration requests`);
    }

    try {
      // Process requests in parallel within the batch
      const results = await Promise.allSettled(
        batch.map(async (request) => {
          try {
            const result = await request.regenerationFunction(request);
            return { request, result, success: true };
          } catch (error) {
            return { request, error, success: false };
          }
        })
      );

      // Resolve/reject each promise
      results.forEach((result, index) => {
        const batchItem = batch[index];
        if (result.status === 'fulfilled' && result.value.success) {
          batchItem.resolve(result.value.result);
        } else {
          const error = result.status === 'fulfilled' ? result.value.error : result.reason;
          batchItem.reject(error);
        }
      });

    } catch (error) {
      // Reject all requests in the batch if there's a system error
      batch.forEach(item => item.reject(error));
    }

    // Process next batch after delay
    setTimeout(() => {
      this.processBatch();
    }, this.batchDelay);
  }
}

// Global batch optimizer instance
export const batchOptimizer = new BatchRegenerationOptimizer();

// Performance monitoring
export class PerformanceMonitor {
  constructor() {
    this.metrics = {
      generationTime: [],
      regenerationTime: [],
      apiCalls: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0
    };
  }

  recordGenerationTime(duration) {
    this.metrics.generationTime.push(duration);
    // Keep only last 100 measurements
    if (this.metrics.generationTime.length > 100) {
      this.metrics.generationTime.shift();
    }
  }

  recordRegenerationTime(duration) {
    this.metrics.regenerationTime.push(duration);
    if (this.metrics.regenerationTime.length > 100) {
      this.metrics.regenerationTime.shift();
    }
  }

  incrementApiCalls() {
    this.metrics.apiCalls++;
  }

  recordCacheHit() {
    this.metrics.cacheHits++;
  }

  recordCacheMiss() {
    this.metrics.cacheMisses++;
  }

  recordError() {
    this.metrics.errors++;
  }

  getAverageGenerationTime() {
    const times = this.metrics.generationTime;
    return times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  }

  getAverageRegenerationTime() {
    const times = this.metrics.regenerationTime;
    return times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  }

  getCacheHitRate() {
    const total = this.metrics.cacheHits + this.metrics.cacheMisses;
    return total > 0 ? (this.metrics.cacheHits / total * 100).toFixed(1) : 0;
  }

  getSummary() {
    return {
      averageGenerationTime: Math.round(this.getAverageGenerationTime()),
      averageRegenerationTime: Math.round(this.getAverageRegenerationTime()),
      totalApiCalls: this.metrics.apiCalls,
      cacheHitRate: `${this.getCacheHitRate()}%`,
      totalErrors: this.metrics.errors,
      uptime: process.uptime ? Math.round(process.uptime()) : 0
    };
  }

  reset() {
    this.metrics = {
      generationTime: [],
      regenerationTime: [],
      apiCalls: 0,
      cacheHits: 0,
      cacheMisses: 0,
      errors: 0
    };
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// Enhanced error handling with smart retries
export async function withRetryAndFallback(
  operation,
  fallback,
  maxRetries = 2,
  delay = 1000
) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await operation();
      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`✅ Operation succeeded on attempt ${attempt}`);
      }
      return result;
    } catch (error) {
      lastError = error;
      performanceMonitor.recordError();

      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.warn(`⚠️ Operation failed on attempt ${attempt}:`, error.message);
      }

      if (attempt < maxRetries) {
        // Exponential backoff
        const waitTime = delay * Math.pow(2, attempt - 1);
        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log(`⏳ Retrying in ${waitTime}ms...`);
        }
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  // All attempts failed, use fallback
  if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
    console.log(`🔄 Using fallback after ${maxRetries} failed attempts`);
  }

  try {
    const fallbackResult = await fallback();
    return fallbackResult;
  } catch (fallbackError) {
    console.error('Fallback also failed:', fallbackError);
    throw lastError; // Throw the original error
  }
}

// Utility functions for prompt optimization
export function optimizePromptForCaching(prompt) {
  // Remove dynamic elements that don't affect the core prompt
  return prompt
    .replace(/Timestamp: .+/g, '')
    .replace(/Session ID: .+/g, '')
    .replace(/Generated at: .+/g, '')
    .trim();
}

export function createBatchPrompt(individualPrompts, batchType) {
  const batchInstructions = {
    regeneration: 'Generate multiple regenerated versions of content. Each should be unique but maintain the same quality and tone.',
    cadence: 'Generate multiple cadence emails in sequence. Each email should flow naturally from the previous one.',
    variation: 'Generate multiple variations of the same content type with different approaches.'
  };

  const basePrompt = `You are generating multiple pieces of content in a single batch.

**BATCH TYPE:** ${batchType}
**INSTRUCTION:** ${batchInstructions[batchType] || 'Generate multiple content items efficiently.'}

**CONTENT TO GENERATE:**
${individualPrompts.map((prompt, index) => `
**ITEM ${index + 1}:**
${prompt}
`).join('\n')}

**OUTPUT FORMAT:**
Respond with a JSON array containing all generated items in the same order as the input. Each item should be a complete response to its corresponding prompt.

{
  "results": [
    "Generated content for item 1",
    "Generated content for item 2",
    ...
  ]
}

**REQUIREMENTS:**
- Each item must be a complete, high-quality response
- Maintain consistent tone and quality across all items
- Ensure each item is unique and not repetitive
- Follow the specific instructions for each individual prompt`;

  return basePrompt;
}

// Performance utility functions
export function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

export function logPerformanceMetrics() {
  const summary = performanceMonitor.getSummary();
  const cacheStats = promptCache.getStats();

  console.log('📊 Performance Metrics:');
  console.log(`  Average Generation Time: ${formatDuration(summary.averageGenerationTime)}`);
  console.log(`  Average Regeneration Time: ${formatDuration(summary.averageRegenerationTime)}`);
  console.log(`  Total API Calls: ${summary.totalApiCalls}`);
  console.log(`  Cache Hit Rate: ${summary.cacheHitRate} (${cacheStats.hits} hits, ${cacheStats.misses} misses)`);
  console.log(`  Total Errors: ${summary.totalErrors}`);
  console.log(`  Uptime: ${summary.uptime}s`);

  if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
    console.log('🔍 Debug Info:');
    console.log(`  Prompt Cache Size: ${cacheStats.size}/${promptCache.maxSize}`);
    console.log(`  Batch Queue Length: ${batchOptimizer.batchQueue.length}`);
    console.log(`  Feature Flags: ${JSON.stringify(PERFORMANCE_FLAGS, null, 2)}`);
  }
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  // Phase 5: Initialize cache analytics if enabled
  if (PERFORMANCE_FLAGS.ENABLE_CACHE_ANALYTICS) {
    enhanceCacheWithAnalytics();
  }

  // Phase 5: Start cache warming if enabled
  if (PERFORMANCE_FLAGS.ENABLE_CACHE_WARMING) {
    // Delay cache warming to avoid blocking initial load
    setTimeout(async () => {
      try {
        await cacheWarmer.analyzeAndWarmCache();
      } catch (error) {
        console.warn('⚠️ Cache warming initialization failed:', error);
      }
    }, 5000);
  }

  // Expose performance utilities to console for debugging
  window.outboundgenPerformance = {
    monitor: performanceMonitor,
    cache: promptCache,
    batch: batchOptimizer,
    cacheWarmer: cacheWarmer,
    cacheAnalytics: cacheAnalytics,
    flags: PERFORMANCE_FLAGS,
    logMetrics: logPerformanceMetrics,
    getCacheReport: () => cacheAnalytics.getPerformanceReport()
  };

  if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
    console.log('🚀 Performance optimizations initialized (Phase 5 Complete)');
    console.log('💡 Use window.outboundgenPerformance.logMetrics() to view performance data');
    console.log('📊 Use window.outboundgenPerformance.getCacheReport() for cache analytics');
  }
}

// =============================================================================
// PHASE 4: PARALLEL PROCESSING UTILITIES
// =============================================================================

// Parallel content generation processor
export class ParallelGenerationProcessor {
  constructor() {
    this.maxConcurrency = 3; // Limit concurrent API calls
    this.timeout = 30000; // 30 second timeout per task
    this.retryAttempts = 2;
  }

  // Process multiple generation tasks in parallel with safety controls
  async processInParallel(tasks, options = {}) {
    const {
      maxConcurrency = this.maxConcurrency,
      timeout = this.timeout,
      retryAttempts = this.retryAttempts
    } = options;

    if (!PERFORMANCE_FLAGS.ENABLE_PARALLEL_PROCESSING) {
      console.log('⚠️ Parallel processing disabled, falling back to sequential');
      return await this.processSequentially(tasks);
    }

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`🚀 Processing ${tasks.length} tasks in parallel (max: ${maxConcurrency})`);
    }

    // Group tasks into batches for controlled concurrency
    const batches = this.createBatches(tasks, maxConcurrency);
    const results = [];

    for (const batch of batches) {
      const batchResults = await this.processBatch(batch, { timeout, retryAttempts });
      results.push(...batchResults);
    }

    return results;
  }

  // Create task batches for controlled concurrency
  createBatches(tasks, batchSize) {
    const batches = [];
    for (let i = 0; i < tasks.length; i += batchSize) {
      batches.push(tasks.slice(i, i + batchSize));
    }
    return batches;
  }

  // Process a single batch of tasks in parallel
  async processBatch(batch, { timeout, retryAttempts }) {
    const timeoutPromises = batch.map(task =>
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Task timeout')), timeout)
      )
    );

    try {
      const results = await Promise.allSettled(
        batch.map((task, index) =>
          Promise.race([
            this.executeTaskWithRetry(task, retryAttempts),
            timeoutPromises[index]
          ])
        )
      );

      return results.map((result, index) => {
        if (result.status === 'fulfilled') {
          return {
            success: true,
            taskId: batch[index].id,
            result: result.value,
            processingTime: result.value.processingTime || 0
          };
        } else {
          console.warn(`❌ Task ${batch[index].id} failed:`, result.reason);
          return {
            success: false,
            taskId: batch[index].id,
            error: result.reason.message,
            processingTime: 0
          };
        }
      });
    } catch (error) {
      console.error('❌ Batch processing failed:', error);
      // Fallback to sequential processing for this batch
      return await this.processBatchSequentially(batch);
    }
  }

  // Execute a single task with retry logic
  async executeTaskWithRetry(task, retryAttempts) {
    const startTime = Date.now();
    let lastError;

    for (let attempt = 1; attempt <= retryAttempts; attempt++) {
      try {
        const result = await task.execute();
        const processingTime = Date.now() - startTime;

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log(`✅ Task ${task.id} completed in ${formatDuration(processingTime)} (attempt ${attempt})`);
        }

        return {
          ...result,
          processingTime,
          attempt
        };
      } catch (error) {
        lastError = error;

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.warn(`⚠️ Task ${task.id} failed on attempt ${attempt}:`, error.message);
        }

        if (attempt < retryAttempts) {
          const waitTime = 1000 * Math.pow(2, attempt - 1); // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    throw lastError;
  }

  // Fallback: Process tasks sequentially
  async processSequentially(tasks) {
    console.log('🔄 Processing tasks sequentially (fallback mode)');
    const results = [];

    for (const task of tasks) {
      try {
        const startTime = Date.now();
        const result = await task.execute();
        const processingTime = Date.now() - startTime;

        results.push({
          success: true,
          taskId: task.id,
          result,
          processingTime
        });
      } catch (error) {
        console.warn(`❌ Task ${task.id} failed in sequential mode:`, error);
        results.push({
          success: false,
          taskId: task.id,
          error: error.message,
          processingTime: 0
        });
      }
    }

    return results;
  }

  // Fallback: Process batch sequentially
  async processBatchSequentially(batch) {
    const results = [];

    for (const task of batch) {
      try {
        const startTime = Date.now();
        const result = await task.execute();
        const processingTime = Date.now() - startTime;

        results.push({
          success: true,
          taskId: task.id,
          result,
          processingTime
        });
      } catch (error) {
        results.push({
          success: false,
          taskId: task.id,
          error: error.message,
          processingTime: 0
        });
      }
    }

    return results;
  }

  // Get performance statistics
  getStats() {
    return {
      maxConcurrency: this.maxConcurrency,
      timeout: this.timeout,
      retryAttempts: this.retryAttempts,
      parallelEnabled: PERFORMANCE_FLAGS.ENABLE_PARALLEL_PROCESSING
    };
  }
}

// Global parallel processor instance
export const parallelProcessor = new ParallelGenerationProcessor();

// Utility to create parallel generation tasks
export function createGenerationTask(id, type, executeFunction, dependencies = []) {
  return {
    id,
    type,
    execute: executeFunction,
    dependencies,
    createdAt: Date.now()
  };
}

// Utility to validate parallel processing results
export function validateParallelResults(results, expectedTaskIds) {
  const successfulResults = results.filter(r => r.success);
  const failedResults = results.filter(r => !r.success);

  const missingTasks = expectedTaskIds.filter(id =>
    !results.some(r => r.taskId === id)
  );

  return {
    isValid: missingTasks.length === 0 && failedResults.length === 0,
    successfulResults,
    failedResults,
    missingTasks,
    successRate: successfulResults.length / expectedTaskIds.length
  };
}

// =============================================================================
// END PHASE 4: PARALLEL PROCESSING UTILITIES
// =============================================================================

// =============================================================================
// PHASE 5: CACHE ANALYTICS AND MONITORING
// =============================================================================

// CacheAnalytics class has been moved to the top to fix initialization order

// Integration hooks for enhanced monitoring
export function enhanceCacheWithAnalytics() {
  if (!PERFORMANCE_FLAGS.ENABLE_CACHE_ANALYTICS) return;

  // Wrap original cache methods with analytics
  const originalGet = promptCache.get.bind(promptCache);
  const originalSet = promptCache.set.bind(promptCache);

  promptCache.get = function(prompt, model, maxTokens) {
    const result = originalGet(prompt, model, maxTokens);
    if (result !== null) {
      cacheAnalytics.recordCacheHit(false); // Exact match
    } else {
      cacheAnalytics.recordCacheMiss();
    }
    return result;
  };

  promptCache.set = function(prompt, model, maxTokens, data) {
    const result = originalSet(prompt, model, maxTokens, data);
    cacheAnalytics.recordMetric('cache_set', { promptLength: prompt.length });
    return result;
  };

  // Monitor cache warming
  const originalAnalyzeAndWarmCache = cacheWarmer.analyzeAndWarmCache.bind(cacheWarmer);
  cacheWarmer.analyzeAndWarmCache = async function() {
    try {
      await originalAnalyzeAndWarmCache();
      cacheAnalytics.recordWarmingAttempt(true);
    } catch (error) {
      cacheAnalytics.recordWarmingAttempt(false);
    }
  };

  if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
    console.log('📊 Cache analytics enhanced with monitoring');
  }
}

// =============================================================================
// END PHASE 5: CACHE ANALYTICS AND MONITORING
// =============================================================================

export default {
  PERFORMANCE_FLAGS,
  promptCache,
  batchOptimizer,
  performanceMonitor,
  parallelProcessor, // Phase 4: Add parallel processor
  cacheWarmer, // Phase 5: Add cache warmer
  cacheAnalytics, // Phase 5: Add cache analytics
  withRetryAndFallback,
  optimizePromptForCaching,
  createBatchPrompt,
  formatDuration,
  logPerformanceMetrics,
  // Phase 4: Export new utilities
  createGenerationTask,
  validateParallelResults,
  // Phase 5: Export new utilities
  enhanceCacheWithAnalytics
};