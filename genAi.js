// Send prompt to backend to generate and save image
export const generateImage = async(prompt) => {
  const response = await fetch('/generate-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ prompt })
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate image');
  }
  
  console.log(`Image saved: ${data.message}`);
  return data.imageUrl;
};

