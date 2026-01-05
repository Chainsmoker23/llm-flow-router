async function runTests() {
  // Test only Gemini first
  console.log('Testing /gemini route...\n');
  try {
    const response = await mux.handle({
      path: '/gemini',
      messages
    });
    console.log('Gemini response:\n', response + '\n');
  } catch (err) {
    console.error('Gemini failed:', err.message || err);
  }

  // Uncomment one at a time after first succeeds
  // console.log('Testing /safe route...\n');
  // ... etc.
}