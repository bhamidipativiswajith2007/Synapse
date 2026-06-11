import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Problem from '../models/Problem.js';

dotenv.config();

const problems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.

You can return the answer in any order.`,
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 2 + 7 == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 2 + 4 == 6, we return [1, 2].'
      }
    ],
    starterTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    // Write your code here
    
    return [];
}`,
      python: `def twoSum(nums, target):
    # Write your code here
    
    return []`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your code here
        
        return {};
    }
};`,
      java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here
        
        return new int[0];
    }
}`
    },
    testCases: [
      { input: '[2,7,11,15], 9', output: '[0,1]', isPublic: true },
      { input: '[3,2,4], 6', output: '[1,2]', isPublic: true },
      { input: '[3,3], 6', output: '[0,1]', isPublic: true },
      { input: '[1,5,9,11,2,7], 13', output: '[3,4]', isPublic: false }
    ],
    optimalSolution: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only: "()[]{}"'
    ],
    examples: [
      {
        input: 's = "()"',
        output: 'true',
        explanation: 'A single open parenthesis matches its corresponding closed parenthesis.'
      },
      {
        input: 's = "()[]{}"',
        output: 'true',
        explanation: 'All brackets are matching in pairs.'
      },
      {
        input: 's = "(]"',
        output: 'false',
        explanation: 'The closing square bracket does not match the opening standard parenthesis.'
      }
    ],
    starterTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    // Write your code here
    
    return false;
}`,
      python: `def isValid(s):
    # Write your code here
    
    return False`,
      cpp: `#include <string>
#include <stack>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // Write your code here
        
        return false;
    }
};`,
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // Write your code here
        
        return false;
    }
}`
    },
    testCases: [
      { input: '"()"', output: 'true', isPublic: true },
      { input: '"()[]{}"', output: 'true', isPublic: true },
      { input: '"(]"', output: 'false', isPublic: true },
      { input: '"([)]"', output: 'false', isPublic: false },
      { input: '"{[]}"', output: 'true', isPublic: false }
    ],
    optimalSolution: `function isValid(s) {
    const stack = [];
    const map = {
        ')': '(',
        '}': '{',
        ']': '['
    };
    
    for (let char of s) {
        if (char === '(' || char === '{' || char === '[') {
            stack.push(char);
        } else {
            if (stack.pop() !== map[char]) {
                return false;
            }
        }
    }
    
    return stack.length === 0;
}`
  },
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    description: `Given an array of \`intervals\` where \`intervals[i] = [starti, endi]\`, merge all overlapping intervals, and return *an array of the non-overlapping intervals that cover all the intervals in the input*.`,
    constraints: [
      '1 <= intervals.length <= 10^4',
      'intervals[i].length == 2',
      '0 <= starti <= endi <= 10^4'
    ],
    examples: [
      {
        input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
        output: '[[1,6],[8,10],[15,18]]',
        explanation: 'Since intervals [1,3] and [2,6] overlap, merge them into [1,6].'
      },
      {
        input: 'intervals = [[1,4],[4,5]]',
        output: '[[1,5]]',
        explanation: 'Intervals [1,4] and [4,5] are considered overlapping.'
      }
    ],
    starterTemplates: {
      javascript: `/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
function merge(intervals) {
    // Write your code here
    
    return [];
}`,
      python: `def merge(intervals):
    # Write your code here
    
    return []`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // Write your code here
        
        return {};
    }
};`,
      java: `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        // Write your code here
        
        return new int[0][0];
    }
}`
    },
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', isPublic: true },
      { input: '[[1,4],[4,5]]', output: '[[1,5]]', isPublic: true },
      { input: '[[1,10],[2,3],[4,5],[6,7]]', output: '[[1,10]]', isPublic: false }
    ],
    optimalSolution: `function merge(intervals) {
    if (intervals.length <= 1) return intervals;
    intervals.sort((a, b) => a[0] - b[0]);
    const result = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
        const last = result[result.length - 1];
        const curr = intervals[i];
        if (curr[0] <= last[1]) {
            last[1] = Math.max(last[1], curr[1]);
        } else {
            result.push(curr);
        }
    }
    return result;
}`
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache',
    difficulty: 'Hard',
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Implement the \`LRUCache\` class:
* \`LRUCache(capacity)\` Initialize the LRU cache with positive size \`capacity\`.
* \`get(key)\` Return the value of the \`key\` if the key exists, otherwise return \`-1\`.
* \`put(key, value)\` Update the value of the \`key\` if the \`key\` exists. Otherwise, add the \`key-value\` pair to the cache. If the number of keys exceeds the \`capacity\` from this operation, **evict** the least recently used key.

The functions \`get\` and \`put\` must each run in \`O(1)\` average time complexity.`,
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10^4',
      '0 <= value <= 10^5',
      'At most 2 * 10^5 calls will be made to get and put.'
    ],
    examples: [
      {
        input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]\\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]',
        output: '[null, null, null, 1, null, -1, null, -1, 3, 4]',
        explanation: `LRUCache lRUCache = new LRUCache(2);
lRUCache.put(1, 1); // cache is {1=1}
lRUCache.put(2, 2); // cache is {1=1, 2=2}
lRUCache.get(1);    // return 1
lRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}
lRUCache.get(2);    // returns -1 (not found)
lRUCache.put(4, 4); // LRU key was 1, evicts key 1, cache is {4=4, 3=3}
lRUCache.get(1);    // return -1 (not found)
lRUCache.get(3);    // return 3
lRUCache.get(4);    // return 4`
      }
    ],
    starterTemplates: {
      javascript: `/**
 * @param {number} capacity
 */
class LRUCache {
    constructor(capacity) {
        // Write constructor
    }

    /** 
     * @param {number} key
     * @return {number}
     */
    get(key) {
        // Write logic
        return -1;
    }

    /** 
     * @param {number} key 
     * @param {number} value
     * @return {void}
     */
    put(key, value) {
        // Write logic
    }
}`,
      python: `class LRUCache:
    def __init__(self, capacity: int):
        # Write constructor
        pass

    def get(self, key: int) -> int:
        # Write logic
        return -1

    def put(self, key: int, value: int) -> None:
        # Write logic
        pass`,
      cpp: `class LRUCache {
public:
    LRUCache(int capacity) {
        // Write constructor
    }
    
    int get(int key) {
        // Write logic
        return -1;
    }
    
    void put(int key, int value) {
        // Write logic
    }
};`,
      java: `class LRUCache {
    public LRUCache(int capacity) {
        // Write constructor
    }
    
    public int get(int key) {
        // Write logic
        return -1;
    }
    
    public void put(int key, int value) {
        // Write logic
    }
}`
    },
    testCases: [
      { input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]\\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]', output: '[null, null, null, 1, null, -1, null, -1, 3, 4]', isPublic: true }
    ],
    optimalSolution: `class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.cache = new Map();
    }

    get(key) {
        if (!this.cache.has(key)) return -1;
        const val = this.cache.get(key);
        this.cache.delete(key);
        this.cache.set(key, val);
        return val;
    }

    put(key, value) {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        this.cache.set(key, value);
    }
}`
  }
];

export async function seedDB() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/synapse';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected for seeding successfully.');
    
    await Problem.deleteMany({});
    console.log('Cleared existing Problems collections.');
    
    await Problem.insertMany(problems);
    console.log(`Successfully seeded ${problems.length} premium coding challenges.`);
  } catch (error) {
    console.error('Error during database seeding:', error);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

// Run seeder directly if execute flag exists
if (process.argv[1] && process.argv[1].endsWith('problemSeed.js')) {
  seedDB().then(() => process.exit(0)).catch(() => process.exit(1));
}
