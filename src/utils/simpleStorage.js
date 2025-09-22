// Enhanced localStorage utility for research history with validation and error handling
class SimpleStorage {
  save(key, data) {
    try {
      // Validate data before saving
      if (!data || typeof data === 'undefined') {
        console.warn('⚠️ Attempting to save undefined data');
        return false;
      }

      // Test localStorage availability
      const testKey = '__localStorage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);

      const dataString = JSON.stringify(data);
      localStorage.setItem(key, dataString);

      // Verify save was successful
      const savedData = localStorage.getItem(key);
      if (savedData !== dataString) {
        console.error('❌ Save verification failed');
        return false;
      }

      console.log(`💾 ${key} saved to localStorage (${dataString.length} chars)`);
      return true;
    } catch (error) {
      console.error('❌ Failed to save to localStorage:', error);

      // Handle quota exceeded error
      if (error.name === 'QuotaExceededError') {
        console.warn('⚠️ localStorage quota exceeded, attempting to clear old data');
        this.clear(key);
        // Try saving again with just the most recent items
        try {
          if (Array.isArray(data) && data.length > 50) {
            const recentData = data.slice(0, 50); // Keep only 50 most recent items
            localStorage.setItem(key, JSON.stringify(recentData));
            console.log('💾 Saved truncated data due to quota limits');
            return true;
          }
        } catch (retryError) {
          console.error('❌ Retry save failed:', retryError);
        }
      }
      return false;
    }
  }

  load(key) {
    try {
      const dataString = localStorage.getItem(key);
      if (!dataString) {
        console.log(`📁 No data found for key: ${key}`);
        return null;
      }

      const parsedData = JSON.parse(dataString);
      console.log(`📂 ${key} loaded from localStorage (${dataString.length} chars)`);
      return parsedData;
    } catch (error) {
      console.error(`❌ Failed to load ${key} from localStorage:`, error);

      // If data is corrupted, clear it
      if (error instanceof SyntaxError) {
        console.warn(`⚠️ Corrupted data found for ${key}, clearing...`);
        this.clear(key);
      }
      return null;
    }
  }

  clear(key) {
    try {
      localStorage.removeItem(key);
      console.log(`🗑️ ${key} cleared from localStorage`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to clear ${key} from localStorage:`, error);
      return false;
    }
  }

  // Utility method to check available space
  getAvailableSpace() {
    try {
      const testString = new Array(1024 * 1024).join('x'); // 1MB test string
      let totalSize = 0;
      let i = 0;

      while (i < 100) { // Test up to 100MB
        try {
          localStorage.setItem(`test_${i}`, testString);
          totalSize += 1024; // 1KB
          i++;
        } catch (e) {
          // Clean up test data
          for (let j = 0; j < i; j++) {
            localStorage.removeItem(`test_${j}`);
          }
          return totalSize;
        }
      }

      // Clean up test data
      for (let j = 0; j < i; j++) {
        localStorage.removeItem(`test_${j}`);
      }

      return totalSize;
    } catch (error) {
      console.error('Error checking available space:', error);
      return 0;
    }
  }
}

const simpleStorage = new SimpleStorage();
export default simpleStorage;