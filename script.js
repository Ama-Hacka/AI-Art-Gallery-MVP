import {generateImage} from './genAi.js';

// Get form and input elements
const form = document.getElementById('imageForm');
const textInput = document.getElementById('textInput');
const container = document.querySelector('.image-container');
const submitBtn = document.getElementById('submitBtn');
const tryAgainBtn = document.getElementById('tryAgainBtn');
const previousImagesContainer = document.getElementById('previousImages');

// Load previously generated images on page load
async function loadPreviousImages() {
    try {
        const response = await fetch('/list-images');
        const data = await response.json();
        
        if (data.images && data.images.length > 0) {
            previousImagesContainer.innerHTML = '';
            data.images.forEach(image => {
                // Extract prompt from filename (format: timestamp-prompt.jpg)
                const filenameWithoutExt = image.filename.replace(/\.[^/.]+$/, '');
                const promptMatch = filenameWithoutExt.split('-').slice(1).join('-');
                const prompt = promptMatch.replace(/-/g, ' ');
                
                const imgWrapper = document.createElement('div');
                imgWrapper.className = 'image-item';
                const imgElement = document.createElement('img');
                imgElement.src = image.url;
                imgElement.alt = prompt;
                
                const caption = document.createElement('div');
                caption.className = 'image-caption';
                caption.textContent = prompt;
                
                imgWrapper.appendChild(imgElement);
                imgWrapper.appendChild(caption);
                previousImagesContainer.appendChild(imgWrapper);
            });
        }
    } catch (error) {
        console.error('Error loading images:', error);
    }
}

// Load images when page loads
window.addEventListener('load', loadPreviousImages);

// Handle form submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const inputValue = textInput.value;
    console.log('Form submitted with value:', inputValue);
    
    // Clear previous image
    container.innerHTML = '<p>Generating image...</p>';
    
    try {
        // Generate and save image via backend
        const imageUrl = await generateImage(inputValue);
        
        // Create and append image element
        const imgElement = document.createElement('img');
        imgElement.src = imageUrl;
        imgElement.alt = inputValue;
        container.innerHTML = '';
        container.appendChild(imgElement);
        
        // Show try again button, hide submit button
        submitBtn.style.display = 'none';
        tryAgainBtn.style.display = 'block';
        
        // Reload previously generated images
        loadPreviousImages();
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
    }
});

// Handle try again button
tryAgainBtn.addEventListener('click', function() {
    // Reset form
    form.reset();
    textInput.value = '';
    
    // Clear image container
    container.innerHTML = '';
    
    // Show submit button, hide try again button
    submitBtn.style.display = 'block';
    tryAgainBtn.style.display = 'none';
    
    // Focus on input
    textInput.focus();
});


