const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
let authToken = '';
let createdTopics = [];
let createdResources = [];

// Helper function to make authenticated requests
const makeRequest = async (method, url, data = null) => {
  const headers = {};

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (data) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    method,
    url: `${BASE_URL}${url}`,
    headers
  };

  if (data) {
    config.data = data;
  }

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`Error in ${method} ${url}:`, error.response?.data || error.message);
    throw error;
  }
};

// Authentication
const authenticate = async () => {
  console.log('🔐 Registering/Login user...');

  const testEmail = 'test@example.com';
  const testName = 'Test User';
  const testPassword = 'Test@123';

  try {
    // Try to login first (in case user already exists)
    const loginResponse = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword
    });

    authToken = loginResponse.token;
    console.log('User logged in successfully');
    console.log(`Token received: ${authToken ? 'Yes' : 'No'} (${authToken?.length || 0} chars)`);
    return;
  } catch (loginError) {
    console.log('ℹ️ User does not exist, attempting registration...');
  }

  try {
    // Try to register a new user with correct role format
    const authResponse = await makeRequest('POST', '/api/auth/register', {
      email: testEmail,
      name: testName,
      password: testPassword,
      role: 'Admin' // Using correct role format from UserRoleType enum
    });

    authToken = authResponse.token;
    console.log('User registered successfully');
    console.log(`Token received: ${authToken ? 'Yes' : 'No'} (${authToken?.length || 0} chars)`);
  } catch (registerError) {
    console.log('Registration failed, trying with Editor role...');

    try {
      // Try with Editor role if Admin fails
      const authResponse = await makeRequest('POST', '/api/auth/register', {
        email: testEmail,
        name: testName,
        password: testPassword,
        role: 'Editor'
      });

      authToken = authResponse.token;
      console.log('User registered as Editor successfully');
      console.log(`Token received: ${authToken ? 'Yes' : 'No'} (${authToken?.length || 0} chars)`);
    } catch (editorError) {
      console.log('ℹ️ Trying with Viewer role...');

      try {
        // Try with Viewer role as last resort
        const authResponse = await makeRequest('POST', '/api/auth/register', {
          email: testEmail,
          name: testName,
          password: testPassword,
          role: 'Viewer'
        });

        authToken = authResponse.token;
        console.log('User registered as Viewer successfully');
        console.log(`Token received: ${authToken ? 'Yes' : 'No'} (${authToken?.length || 0} chars)`);
      } catch (viewerError) {
        console.error('All authentication methods failed');
        throw viewerError;
      }
    }
  }
};

// Create topics with hierarchy
const createTopics = async () => {
  console.log('\n📚 Creating topics...');

  const topicsData = [
    {
      name: 'Programming Fundamentals',
      content: 'Basic concepts of programming including variables, functions, and control structures.'
    },
    {
      name: 'Data Structures',
      content: 'Study of arrays, linked lists, stacks, queues, trees, and graphs.',
      parentIndex: 0 // Child of Programming Fundamentals
    },
    {
      name: 'Algorithms',
      content: 'Common algorithms including sorting, searching, and graph algorithms.',
      parentIndex: 0 // Child of Programming Fundamentals
    },
    {
      name: 'Web Development',
      content: 'Frontend and backend web development technologies and practices.'
    },
    {
      name: 'JavaScript',
      content: 'JavaScript programming language fundamentals and advanced concepts.',
      parentIndex: 3 // Child of Web Development
    },
    {
      name: 'Node.js',
      content: 'Server-side JavaScript runtime and ecosystem.',
      parentIndex: 4 // Child of JavaScript
    },
    {
      name: 'React',
      content: 'React library for building user interfaces.',
      parentIndex: 4 // Child of JavaScript
    },
    {
      name: 'Database Design',
      content: 'Principles of database design, normalization, and optimization.'
    },
    {
      name: 'SQL',
      content: 'Structured Query Language for database management.',
      parentIndex: 7 // Child of Database Design
    },
    {
      name: 'NoSQL',
      content: 'Non-relational database systems and their use cases.',
      parentIndex: 7 // Child of Database Design
    }
  ];

  for (let i = 0; i < topicsData.length; i++) {
    const topicData = topicsData[i];
    const createData = {
      name: topicData.name,
      content: topicData.content
    };

    // Add parent topic ID if specified
    if (topicData.parentIndex !== undefined && createdTopics[topicData.parentIndex]) {
      createData.parentTopicId = createdTopics[topicData.parentIndex].id;
    }

    try {
      const topic = await makeRequest('POST', '/api/topics', createData);
      createdTopics.push(topic);
      console.log(`Created topic: ${topic.name} (ID: ${topic.id})`);
    } catch (error) {
      console.error(`Failed to create topic: ${topicData.name}`);
    }
  }
};

// Update topics to create versions
const updateTopics = async () => {
  console.log('\n🔄 Updating topics to create versions...');

  const updates = [
    {
      index: 0,
      name: 'Programming Fundamentals - Updated',
      content: 'Enhanced basic concepts of programming including variables, functions, control structures, and object-oriented programming principles.'
    },
    {
      index: 4,
      name: 'JavaScript - ES6+',
      content: 'Modern JavaScript programming including ES6+ features, async/await, modules, and advanced concepts.'
    },
    {
      index: 6,
      name: 'React - Hooks & Context',
      content: 'React library for building user interfaces with modern hooks, context API, and performance optimization.'
    }
  ];

  for (const update of updates) {
    if (createdTopics[update.index]) {
      try {
        const updatedTopic = await makeRequest('PUT', `/api/topics/${createdTopics[update.index].id}`, {
          name: update.name,
          content: update.content
        });
        console.log(`Updated topic: ${updatedTopic.name} (Version: ${updatedTopic.version})`);
      } catch (error) {
        console.error(`Failed to update topic: ${createdTopics[update.index].name}`);
      }
    }
  }
};

// Create resources for topics
const createResources = async () => {
  console.log('\n📄 Creating resources for topics...');

  const resourcesData = [
    // Programming Fundamentals resources
    {
      topicIndex: 0,
      url: 'https://www.codecademy.com/learn/learn-programming-basics',
      description: 'Interactive programming basics course',
      type: 'LINK'
    },
    {
      topicIndex: 0,
      url: 'https://example.com/programming-fundamentals.pdf',
      description: 'Programming Fundamentals PDF Guide',
      type: 'PDF'
    },

    // Data Structures resources
    {
      topicIndex: 1,
      url: 'https://www.youtube.com/watch?v=data-structures',
      description: 'Data Structures Video Tutorial Series',
      type: 'VIDEO'
    },
    {
      topicIndex: 1,
      url: 'https://visualgo.net/en',
      description: 'Interactive data structures visualizations',
      type: 'LINK'
    },

    // JavaScript resources
    {
      topicIndex: 4,
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
      description: 'MDN JavaScript Documentation',
      type: 'DOCUMENT'
    },
    {
      topicIndex: 4,
      url: 'https://javascript.info/',
      description: 'The Modern JavaScript Tutorial',
      type: 'ARTICLE'
    },

    // React resources
    {
      topicIndex: 6,
      url: 'https://reactjs.org/docs/getting-started.html',
      description: 'Official React Documentation',
      type: 'DOCUMENT'
    },
    {
      topicIndex: 6,
      url: 'https://www.youtube.com/watch?v=react-tutorial',
      description: 'React Hooks Complete Tutorial',
      type: 'VIDEO'
    },

    // Node.js resources
    {
      topicIndex: 5,
      url: 'https://nodejs.org/en/docs/',
      description: 'Official Node.js Documentation',
      type: 'DOCUMENT'
    },
    {
      topicIndex: 5,
      url: 'https://example.com/nodejs-guide.pdf',
      description: 'Complete Node.js Development Guide',
      type: 'PDF'
    },

    // SQL resources
    {
      topicIndex: 8,
      url: 'https://www.w3schools.com/sql/',
      description: 'SQL Tutorial and Reference',
      type: 'LINK'
    },
    {
      topicIndex: 8,
      url: 'https://example.com/sql-cheatsheet.png',
      description: 'SQL Commands Cheat Sheet',
      type: 'IMAGE'
    }
  ];

  for (const resourceData of resourcesData) {
    if (createdTopics[resourceData.topicIndex]) {
      try {
        const resource = await makeRequest('POST', '/api/resources', {
          topicId: createdTopics[resourceData.topicIndex].id,
          url: resourceData.url,
          description: resourceData.description,
          type: resourceData.type
        });

        createdResources.push(resource);
        console.log(`Created resource: ${resource.description} for topic ${createdTopics[resourceData.topicIndex].name}`);
      } catch (error) {
        console.error(`Failed to create resource: ${resourceData.description}`);
      }
    }
  }
};

// Test API endpoints
const testEndpoints = async () => {
  console.log('\n🧪 Testing API endpoints...');

  if (createdTopics.length === 0) {
    console.log('No topics available for testing');
    return;
  }

  try {
    // Test get topic by ID
    console.log('\n📖 Testing get topic by ID...');
    const topic = await makeRequest('GET', `/api/topics/${createdTopics[0].id}`);
    console.log(`Retrieved topic: ${topic.name}`);

    // Test get topic versions
    console.log('\n📚 Testing get topic versions...');
    const versions = await makeRequest('GET', `/api/topics/${createdTopics[0].id}/versions`);
    console.log(`Retrieved ${versions.length} versions for topic: ${createdTopics[0].name}`);

    // Test get topic by version
    if (versions.length > 1) {
      console.log('\n🔢 Testing get topic by version...');
      const versionTopic = await makeRequest('GET', `/api/topics/${createdTopics[0].id}/versions/1`);
      console.log(`Retrieved topic version 1: ${versionTopic.name}`);
    }

    // Test get topic hierarchy
    console.log('\n🌳 Testing get topic hierarchy...');
    const hierarchy = await makeRequest('GET', `/api/topics/${createdTopics[0].id}/hierarchy`);
    console.log(`Retrieved hierarchy for topic: ${hierarchy.topic.name} with ${hierarchy.children.length} children`);

    // Test get all topic hierarchies
    console.log('\n🌲 Testing get all topic hierarchies...');
    const allHierarchies = await makeRequest('GET', '/api/topics/hierarchies/all');
    console.log(`Retrieved ${allHierarchies.length} root topic hierarchies`);

    // Test shortest path
    if (createdTopics.length >= 3) {
      console.log('\n🛣️ Testing shortest path between topics...');
      try {
        const path = await makeRequest('GET', `/api/topics/${createdTopics[0].id}/path/${createdTopics[2].id}`);
        console.log(`Found path with distance ${path.distance} between ${createdTopics[0].name} and ${createdTopics[2].name}`);
      } catch (error) {
        console.log(`ℹ️ No path found between ${createdTopics[0].name} and ${createdTopics[2].name}`);
      }
    }

    // Test get all resources
    console.log('\n📄 Testing get all resources...');
    const allResources = await makeRequest('GET', '/api/resources');
    console.log(`Retrieved ${allResources.length} resources`);

    // Test get resources by topic
    if (createdTopics.length > 0) {
      console.log('\n📋 Testing get resources by topic...');
      const topicResources = await makeRequest('GET', `/api/resources/topic/${createdTopics[0].id}`);
      console.log(`Retrieved ${topicResources.length} resources for topic: ${createdTopics[0].name}`);
    }

    // Test get resource by ID
    if (createdResources.length > 0) {
      console.log('\n📄 Testing get resource by ID...');
      const resource = await makeRequest('GET', `/api/resources/${createdResources[0].id}`);
      console.log(`Retrieved resource: ${resource.description}`);
    }

  } catch (error) {
    console.error('Error testing endpoints');
  }
};

// Main execution function
const runTests = async () => {
  try {
    console.log('🚀 Starting API test script...\n');

    await authenticate();
    await createTopics();
    await updateTopics();
    await createResources();
    await testEndpoints();

    console.log('\nTest script completed successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`   - Created ${createdTopics.length} topics`);
    console.log(`   - Created ${createdResources.length} resources`);
    console.log(`   - Tested multiple API endpoints`);
    console.log(`\n🌐 You can now explore the API at: ${BASE_URL}`);

  } catch (error) {
    console.error('\nTest script failed:', error.message);
    process.exit(1);
  }
};

// Run the tests
runTests();
