// src/utils/hallucinationPrevention/SourceVerificationEngine.js

/**
 * Source Verification Engine for B2B Research Hallucination Prevention
 * Implements multi-layer validation to ensure only accurate, verifiable information
 */

class SourceVerificationEngine {
  constructor() {
    this.authoritativeSources = this.initializeAuthoritativeSources();
    this.sourceCredibilityScores = this.initializeCredibilityScores();
    this.temporalValidator = new TemporalValidationEngine();
    this.confidenceScorer = new ConfidenceScoringEngine();
  }

  /**
   * Initialize authoritative sources with priority rankings
   */
  initializeAuthoritativeSources() {
    return {
      // Primary sources (highest authority)
      sec_filings: {
        priority: 1,
        domains: ['sec.gov', 'investor.emerson.com', 'sec.edgar-online.com'],
        type: 'regulatory_filing',
        confidence_weight: 1.0
      },
      company_investor_relations: {
        priority: 2,
        domains: ['investor.emerson.com', 'ir.emerson.com'],
        type: 'official_disclosure',
        confidence_weight: 0.95
      },
      official_company_website: {
        priority: 3,
        domains: ['emerson.com', 'www.emerson.com'],
        type: 'primary_source',
        confidence_weight: 0.9
      },

      // Secondary sources
      financial_news_reputable: {
        priority: 4,
        domains: ['bloomberg.com', 'reuters.com', 'wsj.com', 'financialtimes.com'],
        type: 'financial_news',
        confidence_weight: 0.8,
        requires_corroboration: true
      },
      press_releases: {
        priority: 5,
        domains: ['businesswire.com', 'prnewswire.com', 'globenewswire.com'],
        type: 'official_communication',
        confidence_weight: 0.75
      },

      // Tertiary sources
      general_news: {
        priority: 6,
        domains: ['news.google.com', 'yahoo.com/news'],
        type: 'general_news',
        confidence_weight: 0.6,
        requires_corroboration: true
      },
      industry_reports: {
        priority: 7,
        domains: ['gartner.com', 'forrester.com', 'idc.com'],
        type: 'analyst_research',
        confidence_weight: 0.7
      }
    };
  }

  /**
   * Initialize credibility scoring system
   */
  initializeCredibilityScores() {
    return {
      domain_reputation: {
        'sec.gov': 1.0,
        'investor.emerson.com': 0.95,
        'emerson.com': 0.9,
        'bloomberg.com': 0.85,
        'reuters.com': 0.85,
        'wsj.com': 0.85,
        'businesswire.com': 0.8,
        'prnewswire.com': 0.8
      },
      source_type_weights: {
        regulatory_filing: 1.0,
        official_disclosure: 0.95,
        primary_source: 0.9,
        financial_news: 0.8,
        official_communication: 0.75,
        general_news: 0.6,
        analyst_research: 0.7
      }
    };
  }

  /**
   * Verify a claim against multiple sources
   */
  async verifyClaim(claim, sources = []) {
    const verification = {
      claim: claim,
      confidence: 0,
      sources: [],
      contradictions: [],
      temporal_validity: null,
      verification_status: 'pending',
      recommendations: []
    };

    try {
      // Process each source
      for (const source of sources) {
        const sourceVerification = await this.verifySource(source);
        verification.sources.push(sourceVerification);
      }

      // Cross-reference with authoritative sources
      const authoritativeSources = await this.findAuthoritativeSources(claim);
      verification.sources.push(...authoritativeSources);

      // Check for contradictions
      verification.contradictions = this.findContradictions(verification.sources);

      // Validate temporal aspects
      verification.temporal_validity = this.temporalValidator.validateInformationAge(
        this.categorizeClaimType(claim),
        this.getMostRecentDate(verification.sources)
      );

      // Calculate confidence score
      verification.confidence = this.calculateConfidenceScore(verification);

      // Determine verification status
      verification.verification_status = this.determineVerificationStatus(verification);

      // Generate recommendations
      verification.recommendations = this.generateRecommendations(verification);

    } catch (error) {
      console.error('Error in claim verification:', error);
      verification.verification_status = 'error';
      verification.recommendations.push(['Manual verification required due to processing error']);
    }

    return verification;
  }

  /**
   * Verify individual source credibility
   */
  async verifySource(source) {
    const verification = {
      source: source,
      credibility_score: 0,
      authority_level: 'unknown',
      temporal_validity: null,
      content_relevance: 0,
      verification_notes: []
    };

    try {
      // Check domain reputation
      const domainReputation = this.checkDomainReputation(source.url);
      verification.credibility_score += domainReputation * 0.4;

      // Determine source type and authority
      const authorityInfo = this.determineSourceAuthority(source);
      verification.authority_level = authorityInfo.level;
      verification.credibility_score += authorityInfo.weight * 0.3;

      // Validate temporal aspects
      verification.temporal_validity = this.temporalValidator.validateSourceDate(source.date);
      verification.credibility_score += verification.temporal_validity.score * 0.2;

      // Check content relevance
      verification.content_relevance = this.assessContentRelevance(source.content, source.url);
      verification.credibility_score += verification.content_relevance * 0.1;

      // Cap the score at 1.0
      verification.credibility_score = Math.min(1.0, verification.credibility_score);

    } catch (error) {
      console.error('Error verifying source:', error);
      verification.verification_notes.push('Source verification failed');
    }

    return verification;
  }

  /**
   * Find authoritative sources for a claim
   */
  async findAuthoritativeSources(claim) {
    const sources = [];
    const claimType = this.categorizeClaimType(claim);

    // Determine which authoritative sources to check based on claim type
    const relevantSourceTypes = this.getRelevantSourceTypes(claimType);

    for (const sourceType of relevantSourceTypes) {
      try {
        const sourceResults = await this.searchAuthoritativeSources(claim, sourceType);
        sources.push(...sourceResults);
      } catch (error) {
        console.warn(`Error searching ${sourceType} sources:`, error);
      }
    }

    return sources;
  }

  /**
   * Calculate overall confidence score
   */
  calculateConfidenceScore(verification) {
    if (!verification.sources || verification.sources.length === 0) {
      return 0;
    }

    const factors = {
      source_authority: this.calculateSourceAuthorityScore(verification.sources),
      source_corroboration: this.calculateCorroborationScore(verification.sources),
      temporal_freshness: this.calculateTemporalScore(verification.temporal_validity),
      contradiction_absence: this.calculateContradictionScore(verification.contradictions),
      source_count: this.calculateSourceCountScore(verification.sources)
    };

    const weights = {
      source_authority: 0.35,
      source_corroboration: 0.25,
      temporal_freshness: 0.20,
      contradiction_absence: 0.15,
      source_count: 0.05
    };

    const confidenceScore = Object.keys(factors).reduce((score, factor) => {
      return score + (factors[factor] * weights[factor]);
    }, 0);

    return Math.min(1.0, confidenceScore);
  }

  /**
   * Determine verification status based on confidence and other factors
   */
  determineVerificationStatus(verification) {
    const confidence = verification.confidence;
    const sourceCount = verification.sources.length;
    const hasContradictions = verification.contradictions.length > 0;
    const temporalValidity = verification.temporal_validity?.isValid || false;

    if (hasContradictions) {
      return 'contradicted';
    }

    if (confidence >= 0.85 && sourceCount >= 2 && temporalValidity) {
      return 'verified';
    }

    if (confidence >= 0.6 && sourceCount >= 1) {
      return 'partially_verified';
    }

    if (confidence < 0.3) {
      return 'unverified';
    }

    return 'uncertain';
  }

  /**
   * Generate recommendations based on verification results
   */
  generateRecommendations(verification) {
    const recommendations = [];

    if (verification.verification_status === 'contradicted') {
      recommendations.push('Manual verification required - sources contradict each other');
      recommendations.push('Consider excluding this claim or flagging as disputed');
    }

    if (verification.confidence < 0.6) {
      recommendations.push('Seek additional authoritative sources');
      recommendations.push('Consider reducing claim specificity or adding uncertainty language');
    }

    if (!verification.temporal_validity?.isValid) {
      recommendations.push('Update information with more recent sources');
      recommendations.push('Add temporal disclaimer to claim');
    }

    if (verification.sources.length === 0) {
      recommendations.push('No authoritative sources found - claim may be unverifiable');
      recommendations.push('Consider removing claim or marking as speculative');
    }

    return recommendations;
  }

  /**
   * Categorize claim type for targeted verification
   */
  categorizeClaimType(claim) {
    const lowerClaim = claim.toLowerCase();

    if (lowerClaim.includes('ceo') || lowerClaim.includes('cfo') || lowerClaim.includes('president') || lowerClaim.includes('executive')) {
      return 'leadership';
    }

    if (lowerClaim.includes('revenue') || lowerClaim.includes('profit') || lowerClaim.includes('earnings') || lowerClaim.includes('financial')) {
      return 'financial';
    }

    if (lowerClaim.includes('employee') || lowerClaim.includes('workforce') || lowerClaim.includes('staff')) {
      return 'workforce';
    }

    if (lowerClaim.includes('partnership') || lowerClaim.includes('acquisition') || lowerClaim.includes('merger')) {
      return 'business_deal';
    }

    if (lowerClaim.includes('invest') || lowerClaim.includes('funding') || lowerClaim.includes('capital')) {
      return 'investment';
    }

    return 'general';
  }

  /**
   * Get relevant source types for claim category
   */
  getRelevantSourceTypes(claimType) {
    const sourceTypeMap = {
      leadership: ['sec_filings', 'company_investor_relations', 'official_company_website'],
      financial: ['sec_filings', 'company_investor_relations', 'financial_news_reputable'],
      workforce: ['company_investor_relations', 'official_company_website'],
      business_deal: ['press_releases', 'financial_news_reputable', 'company_investor_relations'],
      investment: ['sec_filings', 'company_investor_relations', 'financial_news_reputable'],
      general: ['official_company_website', 'financial_news_reputable', 'general_news']
    };

    return sourceTypeMap[claimType] || sourceTypeMap.general;
  }

  /**
   * Calculate source authority score
   */
  calculateSourceAuthorityScore(sources) {
    if (!sources || sources.length === 0) return 0;

    const authorityScores = sources.map(source => source.credibility_score || 0);
    const averageAuthority = authorityScores.reduce((sum, score) => sum + score, 0) / authorityScores.length;

    return averageAuthority;
  }

  /**
   * Calculate corroboration score
   */
  calculateCorroborationScore(sources) {
    if (!sources || sources.length === 0) return 0;
    if (sources.length === 1) return 0.5;

    // Score based on how many sources agree on the claim
    const agreeingSources = sources.filter(source => source.content_relevance > 0.7);
    return Math.min(1.0, agreeingSources.length / sources.length);
  }

  /**
   * Calculate temporal score
   */
  calculateTemporalScore(temporalValidity) {
    if (!temporalValidity) return 0;
    return temporalValidity.score || 0;
  }

  /**
   * Calculate contradiction score
   */
  calculateContradictionScore(contradictions) {
    if (!contradictions || contradictions.length === 0) return 1.0;
    return Math.max(0, 1.0 - (contradictions.length * 0.3));
  }

  /**
   * Calculate source count score
   */
  calculateSourceCountScore(sources) {
    if (!sources || sources.length === 0) return 0;
    return Math.min(1.0, sources.length / 3); // Optimal at 3+ sources
  }

  /**
   * Find contradictions between sources
   */
  findContradictions(sources) {
    const contradictions = [];

    if (!sources || sources.length < 2) return contradictions;

    for (let i = 0; i < sources.length; i++) {
      for (let j = i + 1; j < sources.length; j++) {
        const contradiction = this.compareSources(sources[i], sources[j]);
        if (contradiction) {
          contradictions.push(contradiction);
        }
      }
    }

    return contradictions;
  }

  /**
   * Compare two sources for contradictions
   */
  compareSources(source1, source2) {
    // This is a simplified contradiction detection
    // In practice, this would use more sophisticated NLP techniques
    if (source1.content_relevance < 0.5 || source2.content_relevance < 0.5) {
      return null;
    }

    // Check for obvious contradictions based on content analysis
    // This would be enhanced with semantic analysis in production
    return null; // Placeholder for actual contradiction detection
  }

  /**
   * Get most recent date from sources
   */
  getMostRecentDate(sources) {
    if (!sources || sources.length === 0) return null;

    const dates = sources
      .map(source => source.date)
      .filter(date => date)
      .map(date => new Date(date));

    if (dates.length === 0) return null;

    return new Date(Math.max(...dates));
  }

  /**
   * Check domain reputation
   */
  checkDomainReputation(url) {
    try {
      const domain = new URL(url).hostname;
      return this.sourceCredibilityScores.domain_reputation[domain] || 0.1;
    } catch (error) {
      return 0.1;
    }
  }

  /**
   * Determine source authority
   */
  determineSourceAuthority(source) {
    try {
      const domain = new URL(source.url).hostname;

      for (const [sourceType, config] of Object.entries(this.authoritativeSources)) {
        if (config.domains.includes(domain)) {
          return {
            level: sourceType,
            weight: config.confidence_weight
          };
        }
      }

      return { level: 'unknown', weight: 0.1 };
    } catch (error) {
      return { level: 'unknown', weight: 0.1 };
    }
  }

  /**
   * Assess content relevance
   */
  assessContentRelevance(content, url) {
    // Simplified relevance assessment
    // In practice, this would use more sophisticated text analysis
    if (!content || content.length === 0) return 0;

    // Basic relevance scoring based on content length and quality indicators
    const contentScore = Math.min(1.0, content.length / 1000); // Longer content tends to be more relevant

    return contentScore;
  }

  /**
   * Search authoritative sources for claim verification
   */
  async searchAuthoritativeSources(claim, sourceType) {
    // This would integrate with actual search APIs in production
    // For now, return empty array as placeholder
    return [];
  }
}

/**
 * Temporal Validation Engine
 */
class TemporalValidationEngine {
  constructor() {
    this.timeDecayFactors = {
      leadership: 365, // 1 year validity
      financial: 90,   // 3 months validity
      workforce: 60,   // 2 months validity
      business_deal: 180, // 6 months validity
      investment: 90,   // 3 months validity
      general: 180      // 6 months validity
    };
  }

  /**
   * Validate information age based on type
   */
  validateInformationAge(infoType, datestamp) {
    if (!datestamp) {
      return {
        isValid: false,
        score: 0,
        ageInDays: null,
        recommendation: 'Date information missing'
      };
    }

    const ageInDays = this.calculateAgeInDays(datestamp);
    const maxAge = this.timeDecayFactors[infoType] || this.timeDecayFactors.general;

    return {
      isValid: ageInDays <= maxAge,
      score: Math.max(0, 1 - (ageInDays / maxAge)),
      ageInDays: ageInDays,
      recommendation: this.getTemporalRecommendation(ageInDays, maxAge)
    };
  }

  /**
   * Validate source date
   */
  validateSourceDate(datestamp) {
    if (!datestamp) {
      return {
        isValid: false,
        score: 0,
        recommendation: 'Source date missing'
      };
    }

    const ageInDays = this.calculateAgeInDays(datestamp);
    const maxAge = 365; // General 1-year maximum

    return {
      isValid: ageInDays <= maxAge,
      score: Math.max(0, 1 - (ageInDays / maxAge)),
      ageInDays: ageInDays,
      recommendation: this.getTemporalRecommendation(ageInDays, maxAge)
    };
  }

  /**
   * Calculate age in days
   */
  calculateAgeInDays(datestamp) {
    try {
      const date = new Date(datestamp);
      const now = new Date();
      return (now - date) / (1000 * 60 * 60 * 24);
    } catch (error) {
      return Infinity;
    }
  }

  /**
   * Get temporal recommendation
   */
  getTemporalRecommendation(ageInDays, maxAge) {
    if (ageInDays <= maxAge * 0.5) {
      return 'Information is current and reliable';
    } else if (ageInDays <= maxAge * 0.8) {
      return 'Information is acceptable but newer sources would be better';
    } else if (ageInDays <= maxAge) {
      return 'Information is approaching expiration date - consider updating';
    } else {
      return 'Information is outdated - seek newer sources';
    }
  }
}

/**
 * Confidence Scoring Engine
 */
class ConfidenceScoringEngine {
  constructor() {
    this.confidenceThresholds = {
      high: 0.85,
      medium: 0.60,
      low: 0.30
    };
  }

  /**
   * Calculate comprehensive confidence score
   */
  calculateConfidenceScore(verification) {
    const factors = {
      sourceAuthority: this.assessSourceAuthority(verification.sources),
      sourceCorroboration: this.assessCorroboration(verification.sources),
      temporalFreshness: this.assessTemporalFreshness(verification.temporal_validity),
      specificity: this.assessSpecificity(verification.claim),
      consistency: this.assessConsistency(verification.sources)
    };

    const weights = {
      sourceAuthority: 0.35,
      sourceCorroboration: 0.25,
      temporalFreshness: 0.20,
      specificity: 0.10,
      consistency: 0.10
    };

    const confidenceScore = Object.keys(factors).reduce((score, factor) => {
      return score + (factors[factor] * weights[factor]);
    }, 0);

    return {
      score: Math.min(1.0, confidenceScore),
      level: this.getConfidenceLevel(confidenceScore),
      factors: factors,
      recommendations: this.generateRecommendations(factors)
    };
  }

  /**
   * Assess source authority
   */
  assessSourceAuthority(sources) {
    if (!sources || sources.length === 0) return 0;

    const authorityScores = sources.map(source => source.credibility_score || 0);
    return authorityScores.reduce((sum, score) => sum + score, 0) / authorityScores.length;
  }

  /**
   * Assess source corroboration
   */
  assessCorroboration(sources) {
    if (!sources || sources.length === 0) return 0;
    if (sources.length === 1) return 0.5;

    const highQualitySources = sources.filter(source => (source.credibility_score || 0) > 0.7);
    return Math.min(1.0, highQualitySources.length / sources.length);
  }

  /**
   * Assess temporal freshness
   */
  assessTemporalFreshness(temporalValidity) {
    if (!temporalValidity) return 0;
    return temporalValidity.score || 0;
  }

  /**
   * Assess claim specificity
   */
  assessSpecificity(claim) {
    if (!claim) return 0;

    // More specific claims (with numbers, dates, etc.) are generally more verifiable
    const hasNumbers = /\d+/.test(claim);
    const hasDates = /\d{4}/.test(claim);
    const hasSpecificTerms = /CEO|CFO|President|\$|million|billion/.test(claim);

    let specificityScore = 0.5; // Base score
    if (hasNumbers) specificityScore += 0.2;
    if (hasDates) specificityScore += 0.2;
    if (hasSpecificTerms) specificityScore += 0.1;

    return Math.min(1.0, specificityScore);
  }

  /**
   * Assess consistency across sources
   */
  assessConsistency(sources) {
    if (!sources || sources.length === 0) return 0;
    if (sources.length === 1) return 1.0;

    // This would involve more sophisticated consistency checking in production
    // For now, return a basic score based on source quality
    const avgQuality = sources.reduce((sum, source) => sum + (source.credibility_score || 0), 0) / sources.length;
    return avgQuality;
  }

  /**
   * Get confidence level
   */
  getConfidenceLevel(score) {
    if (score >= this.confidenceThresholds.high) return 'high';
    if (score >= this.confidenceThresholds.medium) return 'medium';
    return 'low';
  }

  /**
   * Generate recommendations based on confidence factors
   */
  generateRecommendations(factors) {
    const recommendations = [];

    if (factors.sourceAuthority < 0.7) {
      recommendations.push('Seek more authoritative sources');
    }

    if (factors.sourceCorroboration < 0.6) {
      recommendations.push('Find additional sources to corroborate claims');
    }

    if (factors.temporalFreshness < 0.6) {
      recommendations.push('Update with more recent information');
    }

    if (factors.specificity < 0.5) {
      recommendations.push('Add more specific details to improve verifiability');
    }

    if (factors.consistency < 0.7) {
      recommendations.push('Resolve inconsistencies between sources');
    }

    return recommendations;
  }
}

export default SourceVerificationEngine;