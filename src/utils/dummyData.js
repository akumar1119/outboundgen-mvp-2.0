// Dummy data utility for testing functionality without API calls
export const DUMMY_DATA = {
  // Sample research data for different companies
  research: {
    'TechCorp Inc.': `**Company Overview**: TechCorp Inc. is a mid-sized software company specializing in enterprise resource planning (ERP) solutions, founded in 2015. They have approximately 250 employees and $45M in annual revenue.

**Key Business Areas**: 
- Cloud-based ERP systems
- Supply chain management software
- Business intelligence tools
- Customer relationship management integration

**Recent Developments**: 
- Launched AI-powered analytics module last quarter
- Expanded to European market
- Secured $20M Series B funding
- Hiring aggressively for engineering and sales roles

**Pain Points**: 
- Legacy system migration challenges
- Integration complexity with existing client systems
- Competition from larger ERP providers
- Scaling customer support efficiently`,

    'Global Dynamics': `**Company Overview**: Global Dynamics is a multinational manufacturing company with 5,000+ employees across 15 countries. They produce industrial automation equipment and have $2.1B in annual revenue.

**Key Business Areas**: 
- Industrial robotics and automation
- Smart factory solutions
- Predictive maintenance systems
- IoT integration for manufacturing

**Recent Developments**: 
- Major digital transformation initiative
- Investing heavily in AI/ML capabilities
- Facing supply chain disruptions
- Sustainability and carbon reduction goals

**Pain Points**: 
- Aging workforce knowledge retention
- Cybersecurity concerns with connected systems
- Global supply chain volatility
- Regulatory compliance across multiple regions`,

    'Nexus Solutions': `**Company Overview**: Nexus Solutions is a fast-growing SaaS company in the HR tech space, founded in 2019. They have 120 employees and $18M in annual revenue with 80% year-over-year growth.

**Key Business Areas**: 
- Employee engagement platforms
- Performance management software
- Remote team collaboration tools
- People analytics and insights

**Recent Developments**: 
- Recently secured Series C funding
- Expanding to Asia-Pacific region
- Launched mobile-first platform
- Building out enterprise sales team

**Pain Points**: 
- Scaling company culture rapidly
- Enterprise customer acquisition costs
- Product differentiation in crowded market
- International expansion challenges`
  },

  // Sample generated content
  content: {
    email: {
      subject: 'Quick question about your operations',
      body: `Hi {{name}},

Noticed your work at {{company}} in the {{industry}} space. Our platform has helped similar companies reduce their operational costs by up to 30% through automated workflows.

Would you be open to a brief chat next week to explore if this could work for your team?

Best regards,
{{sender_name}}`,
      linkedin: `Hi {{name}} - came across your profile and was impressed by your experience at {{company}}. We've been helping similar companies streamline their operations and thought there might be some interesting synergies. Would be great to connect if you're open to it.`
    },

    cadence: {
      email1: {
        subject: 'Following up on our conversation',
        body: `Hi {{name}},

Following up on our recent discussion about {{company}}'s operations. Based on your role in {{department}}, I thought our automated workflow solutions could be particularly relevant to your team.

Many companies in your space have seen significant efficiency gains. Would you have 15 minutes next week to explore this further?

Best regards,
{{sender_name}}`
      },
      email2: {
        subject: 'Quick check-in',
        body: `Hi {{name}}, just checking if you had a chance to review my previous message about optimizing {{company}}'s workflows. Understanding your current priorities would help me provide more relevant insights.`
      },
      email3: {
        subject: 'Success story similar to {{company}}',
        body: `Hi {{name}},

Thought you might find this relevant - we recently helped a company in your industry reduce their processing time by 40% using our automation platform. They were facing similar challenges with scaling their operations efficiently.

Would you be interested in learning how they achieved these results?

Best regards,
{{sender_name}}`
      },
      email4: {
        subject: 'Following up',
        body: `Hi {{name}}, circling back on the automation discussion. Understanding your current workflow challenges would help me suggest the most relevant solutions for {{company}}.`
      },
      email5: {
        subject: 'Final follow-up',
        body: `Hi {{name}},

I wanted to reach out one final time regarding automation solutions for {{company}}. If now isn't the right time, I completely understand and will respect your inbox.

However, if you do have bandwidth in the future, I'd be happy to share some industry-specific insights that might be valuable.

Best regards,
{{sender_name}}`
      },
      linkedin: `Hi {{name}} - following up on my previous message. Given your role at {{company}} in the {{industry}} space, I thought you might find value in connecting. We've been helping similar companies improve their operational efficiency through intelligent automation.`
    }
  }
};

// Function to generate dummy research data
export const generateDummyResearch = (companyName) => {
  // Find matching company research or generate generic
  const researchText = DUMMY_DATA.research[companyName] || 
    `**Company Overview**: ${companyName} is a mid-sized company in the technology sector. They have been growing steadily and are looking to optimize their operations.

**Key Business Areas**: 
- Core business operations
- Technology infrastructure
- Customer service and support
- Business development

**Recent Developments**: 
- Recent growth and expansion
- Technology modernization efforts
- Focus on efficiency and automation
- Team scaling and development

**Pain Points**: 
- Operational efficiency challenges
- Technology integration issues
- Scaling customer support
- Competition and market pressure`;

  return {
    success: true,
    data: {
      research: researchText,
      timestamp: new Date().toISOString(),
      model: 'Dummy Research Model'
    }
  };
};

// Function to generate dummy content
export const generateDummyContent = (companyName, persona, contentType = 'email') => {
  if (contentType === 'cadence') {
    return {
      success: true,
      data: {
        versionA: DUMMY_DATA.content.cadence,
        timestamp: new Date().toISOString(),
        model: 'Dummy Content Model'
      }
    };
  }

  return {
    success: true,
    data: {
      versionA: DUMMY_DATA.content.email,
      timestamp: new Date().toISOString(),
      model: 'Dummy Content Model'
    }
  };
};

// Function to check if dummy mode is enabled
export const isDummyModeEnabled = () => {
  return localStorage.getItem('dummyMode') === 'true';
};