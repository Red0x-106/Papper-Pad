function replaceTag(element, newTag) {
    if (!element || element.tagName.toLowerCase() === newTag) {
        return element;
    }

    const replacement = document.createElement(newTag);

    Array.from(element.attributes).forEach(attribute => {
        replacement.setAttribute(attribute.name, attribute.value);
    });

    replacement.innerHTML = element.innerHTML;
    element.replaceWith(replacement);

    return replacement;
}

const oldRedo = document.getElementById("redoBtn");

if (oldRedo) {
    replaceTag(oldRedo, "button");
}

document.querySelectorAll("optioon").forEach(option => {
    replaceTag(option, "option");
});

document.querySelectorAll("siv.save-status").forEach(element => {
    replaceTag(element, "div");
});

function renameId(oldId, newId) {
    const element = document.getElementById(oldId);

    if (element && !document.getElementById(newId)) {
        element.id = newId;
    }
}

renameId("DownloadTxt", "downloadTxt");
renameId("PastePlainBtn", "pastePlainBtn");
renameId("replaceBtm", "replaceBtn");
renameId("imageCnavas", "imageCanvas");
renameId("canselImageBtn", "cancelImageBtn");

const editor = document.getElementById("editor");
const documentName = document.getElementById("documentName");
const newDocumentBtn = document.getElementById("newDocument");
const downloadTxtBtn = document.getElementById("downloadTxt");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const fontFamily = document.getElementById("fontFamily");
const fontSize = document.getElementById("fontSize");
const textColor = document.getElementById("textColor");
const highlightColor = document.getElementById("highlightColor");
const insertPageBreakBtn = document.getElementById("insertPageBreak");
const findBtn = document.getElementById("findBtn");
const findPanel = document.getElementById("findPanel");
const findText = document.getElementById("findText");
const replaceText = document.getElementById("replaceText");
const findNextBtn = document.getElementById("findNextBtn");
const replaceBtn = document.getElementById("replaceBtn");
const replaceAllBtn = document.getElementById("replaceAllBtn");
const closeFindBtn = document.getElementById("closeFindBtn");
const pastePlainBtn = document.getElementById("pastePlainBtn");
const wordCount = document.getElementById("wordCount");
const characterCount = document.getElementById("characterCount");
const saveStatus = document.getElementById("saveStatus");
const imagePanel = document.getElementById("imagePanel");
const imageCanvas = document.getElementById("imageCanvas");
const imageWidth = document.getElementById("imageWidth");
const imageHeight = document.getElementById("imageHeight");
const keepRatio = document.getElementById("keepRatio");
const applyImageBtn = document.getElementById("applyImageBtn");
const cancelImageBtn = document.getElementById("cancelImageBtn");

let savedRange = null;
let selectedImage = null;

let lastSearch = "";
let searchPosition = 0;

let workingCanvas = null;
let cropMode = false;
let cropDragging = false;
let cropRect = null;

function setStatus(message) {
    if (saveStatus) {
        saveStatus.textContent = message;
    }
}

function saveSelection() {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
        return;
    }

    const range = selection.getRangeAt(0);

    if (editor.contains(range.commonAncestorContainer)) {
        savedRange = range.cloneRange();
    }
}

function restoreSelection() {
    editor.focus({ preventScroll: true });

    if (
        !savedRange ||
        !editor.contains(savedRange.commonAncestorContainer)
    ) {
        return;
    }

    const selection = window.getSelection();

    selection.removeAllRanges();
    selection.addRange(savedRange);
}

function getCurrentRange() {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
        return null;
    }

    const range = selection.getRangeAt(0);

    if (!editor.contains(range.commonAncestorContainer)) {
        return null;
    }

    return range;
}

document.addEventListener("selectionchange", saveSelection);

function updateCounts() {
    const text = editor.innerText
        .replace(/\u00a0/g, " ")
        .trim();

    if (!text) {
        wordCount.textContent = "0";
        characterCount.textContent = "0";
        return;
    }

    const words = text.split(/\s+/).filter(Boolean);

    wordCount.textContent = words.length;
    characterCount.textContent = text.length;
}
function applyFormat(command) {
    restoreSelection();

    const range = getCurrentRange();

    const paragraphCommands = [
        "justifyLeft",
        "justifyCenter",
        "justifyRight",
        "justifyFull",
        "insertUnorderedList",
        "insertOrderedList"
    ];
    if (
        !paragraphCommands.includes(command) &&
        (!range || range.collapsed)
    ) {
        setStatus("Select text first");
        return;
    }

    document.execCommand("styleWithCSS", false, true);

    document.execCommand(command, false, null);

    saveSelection();
    updateCounts();

    setStatus("Formatting applied");
}

document.querySelectorAll("[data-format]").forEach(button => {

    button.addEventListener("mousedown", event => {
        saveSelection();
        event.preventDefault();
    });

    button.addEventListener("click", () => {
        applyFormat(button.dataset.format);
    });

});


fontFamily.addEventListener("mousedown", saveSelection);

fontFamily.addEventListener("change", () => {
    restoreSelection();

    const range = getCurrentRange();

    if (!range || range.collapsed) {
        setStatus("Select text first");
        return;
    }

    document.execCommand("styleWithCSS", false, true);

    document.execCommand(
        "fontName",
        false,
        fontFamily.value
    );

    saveSelection();
    setStatus("Font changed");
});


fontSize.addEventListener("mousedown", saveSelection);

fontSize.addEventListener("change", () => {
    restoreSelection();

    const range = getCurrentRange();

    if (!range || range.collapsed) {
        setStatus("Select text first");
        return;
    }

    const size = parseInt(fontSize.value, 10);

    const previousFonts = new Set(
        editor.querySelectorAll('font[size="7"]')
    );

    document.execCommand("styleWithCSS", false, false);

    document.execCommand(
        "fontSize",
        false,
        "7"
    );

    const newFonts = Array.from(
        editor.querySelectorAll('font[size="7"]')
    ).filter(element => !previousFonts.has(element));

    if (newFonts.length > 0) {

        newFonts.forEach(element => {
            element.style.fontSize = `${size}px`;
        });

    } else {

        applyStyleToSelection("fontSize", `${size}px`);

    }

    document.execCommand("styleWithCSS", false, true);

    saveSelection();
    updateCounts();

    setStatus("Font size changed");
});

function applyStyleToSelection(property, value) {
    const range = getCurrentRange();

    if (!range || range.collapsed) {
        return;
    }

    const startProbe = document.createRange();
    startProbe.selectNodeContents(editor);

    startProbe.setEnd(
        range.startContainer,
        range.startOffset
    );

    const endProbe = document.createRange();
    endProbe.selectNodeContents(editor);

    endProbe.setEnd(
        range.endContainer,
        range.endOffset
    );

    const absoluteStart = startProbe.toString().length;
    const absoluteEnd = endProbe.toString().length;

    const walker = document.createTreeWalker(
        editor,
        NodeFilter.SHOW_TEXT
    );

    const segments = [];
    let currentNode;
    let position = 0;

    while (currentNode = walker.nextNode()) {

        if (
            currentNode.parentElement.closest(
                ".page-break, [contenteditable='false']"
            )
        ) {
            continue;
        }

        const length = currentNode.nodeValue.length;

        const start = Math.max(
            0,
            absoluteStart - position
        );

        const end = Math.min(
            length,
            absoluteEnd - position
        );

        if (end > start) {
            segments.push({
                node: currentNode,
                start,
                end
            });
        }

        position += length;
    }

    const wrapped = [];

    for (let i = segments.length - 1; i >= 0; i--) {

        const segment = segments[i];

        let node = segment.node;

        if (segment.end < node.length) {
            node.splitText(segment.end);
        }

        if (segment.start > 0) {
            node = node.splitText(segment.start);
        }

        const span = document.createElement("span");

        span.style[property] = value;

        node.parentNode.insertBefore(span, node);
        span.appendChild(node);

        wrapped.unshift(node);
    }

    if (wrapped.length > 0) {

        const selection = window.getSelection();
        const newRange = document.createRange();

        newRange.setStart(wrapped[0], 0);

        const lastNode = wrapped[wrapped.length - 1];

        newRange.setEnd(
            lastNode,
            lastNode.length
        );

        selection.removeAllRanges();
        selection.addRange(newRange);

        saveSelection();
    }
}

textColor.addEventListener("mousedown", saveSelection);

textColor.addEventListener("change", () => {
    restoreSelection();

    const range = getCurrentRange();

    if (!range || range.collapsed) {
        setStatus("Select text first");
        return;
    }

    document.execCommand("styleWithCSS", false, true);

    document.execCommand(
        "foreColor",
        false,
        textColor.value
    );

    saveSelection();
    setStatus("Text color changed");
});


highlightColor.addEventListener("mousedown", saveSelection);

highlightColor.addEventListener("change", () => {
    restoreSelection();

    const range = getCurrentRange();

    if (!range || range.collapsed) {
        setStatus("Select text first");
        return;
    }

    document.execCommand("styleWithCSS", false, true);

    const success = document.execCommand(
        "hiliteColor",
        false,
        highlightColor.value
    );

    if (!success) {
        document.execCommand(
            "backColor",
            false,
            highlightColor.value
        );
    }

    saveSelection();
    setStatus("Highlight changed");
});


undoBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

undoBtn.addEventListener("click", () => {
    restoreSelection();

    document.execCommand("undo");

    updateCounts();
    saveSelection();

    setStatus("Undo");
});


redoBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

redoBtn.addEventListener("click", () => {
    restoreSelection();

    document.execCommand("redo");

    updateCounts();
    saveSelection();

    setStatus("Redo");
});


insertPageBreakBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

insertPageBreakBtn.addEventListener("click", () => {
    restoreSelection();

    const range = getCurrentRange();

    if (!range) {
        setStatus("Click inside the document first");
        return;
    }

    const html = `
        <div class="page-break" contenteditable="false"></div>
        <p><br></p>
    `;

    document.execCommand(
        "insertHTML",
        false,
        html
    );

    saveSelection();
    updateCounts();

    setStatus("Page break inserted");
});


function getTextMap() {
    const walker = document.createTreeWalker(
        editor,
        NodeFilter.SHOW_TEXT
    );

    const segments = [];
    let fullText = "";
    let node;

    while (node = walker.nextNode()) {

        if (
            node.parentElement.closest(
                ".page-break, [contenteditable='false']"
            )
        ) {
            continue;
        }

        const start = fullText.length;

        fullText += node.nodeValue;

        segments.push({
            node,
            start,
            end: fullText.length
        });
    }

    return {
        text: fullText,
        segments
    };
}

function createRangeFromOffsets(start, end, segments) {
    const startSegment = segments.find(segment =>
        start >= segment.start &&
        start < segment.end
    );

    const endSegment = segments.find(segment =>
        end > segment.start &&
        end <= segment.end
    );

    if (!startSegment || !endSegment) {
        return null;
    }

    const range = document.createRange();

    range.setStart(
        startSegment.node,
        start - startSegment.start
    );

    range.setEnd(
        endSegment.node,
        end - endSegment.start
    );

    return range;
}

function selectSearchResult(range) {
    if (!range) {
        return false;
    }

    editor.focus();

    const selection = window.getSelection();

    selection.removeAllRanges();
    selection.addRange(range);

    savedRange = range.cloneRange();

    const parent = range.startContainer.parentElement;

    if (parent) {
        parent.scrollIntoView({
            block: "nearest"
        });
    }

    return true;
}


findBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

findBtn.addEventListener("click", () => {
    findPanel.hidden = !findPanel.hidden;

    if (!findPanel.hidden) {
        findText.focus();
    }
});

closeFindBtn.addEventListener("click", () => {
    findPanel.hidden = true;
    editor.focus();
});


function findNext() {
    const query = findText.value;

    if (!query) {
        setStatus("Enter text to find");
        return;
    }

    const { text, segments } = getTextMap();

    if (query !== lastSearch) {
        lastSearch = query;
        searchPosition = 0;
    }

    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();

    let index = lowerText.indexOf(
        lowerQuery,
        searchPosition
    );

    if (index === -1 && searchPosition > 0) {
        index = lowerText.indexOf(lowerQuery);
    }

    if (index === -1) {
        setStatus("Text not found");
        return;
    }

    const range = createRangeFromOffsets(
        index,
        index + query.length,
        segments
    );

    if (!range) {
        setStatus("Could not select this result");
        return;
    }

    selectSearchResult(range);

    searchPosition = index + query.length;

    setStatus("Match found");
}

findNextBtn.addEventListener("click", findNext);


replaceBtn.addEventListener("click", () => {
    const query = findText.value;
    const replacement = replaceText.value;

    if (!query) {
        return;
    }

    restoreSelection();

    const selection = window.getSelection();

    if (
        selection &&
        selection.rangeCount > 0 &&
        selection.toString().toLowerCase() === query.toLowerCase()
    ) {
        const result = document.execCommand(
            "insertText",
            false,
            replacement
        );

        if (result) {
            searchPosition = Math.max(
                0,
                searchPosition - query.length + replacement.length
            );

            updateCounts();
            setStatus("Text replaced");
            return;
        }
    }

    findNext();
});



replaceAllBtn.addEventListener("click", () => {
    const query = findText.value;
    const replacement = replaceText.value;

    if (!query) {
        return;
    }

    const { text, segments } = getTextMap();

    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();

    const ranges = [];

    let position = 0;

    while (true) {

        const index = lowerText.indexOf(
            lowerQuery,
            position
        );

        if (index === -1) {
            break;
        }

        const range = createRangeFromOffsets(
            index,
            index + query.length,
            segments
        );

        if (range) {
            ranges.push(range);
        }

        position = index + query.length;
    }
    for (let i = ranges.length - 1; i >= 0; i--) {

        const range = ranges[i];

        range.deleteContents();

        range.insertNode(
            document.createTextNode(replacement)
        );
    }

    updateCounts();

    searchPosition = 0;

    setStatus(
        ranges.length === 0
            ? "No matches found"
            : `${ranges.length} replacements made`
    );
});


async function pastePlainText() {
    restoreSelection();

    if (!navigator.clipboard || !navigator.clipboard.readText) {
        setStatus("Clipboard access is unavailable");
        return;
    }

    try {
        const text = await navigator.clipboard.readText();

        if (!text) {
            setStatus("Clipboard is empty");
            return;
        }

        restoreSelection();

        document.execCommand(
            "insertText",
            false,
            text
        );

        saveSelection();
        updateCounts();

        setStatus("Plain text pasted");

    } catch (error) {
        setStatus("Clipboard permission was denied");
        console.error(error);
    }
}

pastePlainBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

pastePlainBtn.addEventListener(
    "click",
    pastePlainText
);


const toolbar = document.querySelector(".toolbar");

const imageToolGroup = document.createElement("div");
imageToolGroup.className = "tool-group";

const insertImageBtn = document.createElement("button");
insertImageBtn.type = "button";
insertImageBtn.textContent = "Insert Image";

const editImageBtn = document.createElement("button");
editImageBtn.type = "button";
editImageBtn.textContent = "Edit Image";

const imageInput = document.createElement("input");
imageInput.type = "file";
imageInput.accept = "image/*";
imageInput.hidden = true;

imageToolGroup.append(
    insertImageBtn,
    editImageBtn,
    imageInput
);

toolbar.appendChild(imageToolGroup);


insertImageBtn.addEventListener("mousedown", event => {
    saveSelection();
    event.preventDefault();
});

insertImageBtn.addEventListener("click", () => {
    saveSelection();
    imageInput.click();
});

imageInput.addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Choose a valid image file.");
        imageInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        insertImage(event.target.result, file.name);
    };

    reader.onerror = () => {
        setStatus("Could not load the image");
    };

    reader.readAsDataURL(file);

    imageInput.value = "";
});

function insertImage(dataURL, name = "Inserted image") {
    restoreSelection();

    const image = document.createElement("img");

    image.src = dataURL;
    image.alt = name;
    image.draggable = false;

    const range = getCurrentRange();

    if (range) {

        range.deleteContents();
        range.insertNode(image);

        const lineBreak = document.createElement("br");

        image.after(lineBreak);

        range.setStartAfter(lineBreak);
        range.collapse(true);

        const selection = window.getSelection();

        selection.removeAllRanges();
        selection.addRange(range);

        saveSelection();

    } else {

        editor.appendChild(image);

    }

    selectImage(image);
    updateCounts();

    setStatus("Image inserted");
}

editor.addEventListener("paste", event => {
    const items = event.clipboardData?.items;

    if (!items) {
        return;
    }

    for (const item of items) {

        if (!item.type.startsWith("image/")) {
            continue;
        }

        const file = item.getAsFile();

        if (!file) {
            continue;
        }

        event.preventDefault();

        saveSelection();

        const reader = new FileReader();

        reader.onload = event => {
            insertImage(
                event.target.result,
                "Pasted image"
            );
        };

        reader.readAsDataURL(file);

        return;
    }
});

function selectImage(image) {
    if (selectedImage) {
        selectedImage.classList.remove("selected-image");
    }

    selectedImage = image;

    if (selectedImage) {
        selectedImage.classList.add("selected-image");
    }
}

editor.addEventListener("click", event => {
    if (event.target.tagName === "IMG") {
        selectImage(event.target);
    } else if (selectedImage) {
        selectedImage.classList.remove("selected-image");
        selectedImage = null;
    }
});

editor.addEventListener("dblclick", event => {
    if (event.target.tagName === "IMG") {
        selectImage(event.target);
        openImageEditor(event.target);
    }
});

editImageBtn.addEventListener("mousedown", event => {
    event.preventDefault();
});

editImageBtn.addEventListener("click", () => {
    if (!selectedImage) {
        setStatus("Select an image first");
        return;
    }

    openImageEditor(selectedImage);
});

editor.addEventListener("keydown", event => {
    if (
        selectedImage &&
        editor.contains(selectedImage) &&
        (event.key === "Delete" || event.key === "Backspace")
    ) {
        event.preventDefault();

        selectedImage.remove();
        selectedImage = null;

        updateCounts();
        setStatus("Image deleted");
    }
});

const cropControls = document.createElement("div");
cropControls.className = "crop-options";

const startCropBtn = document.createElement("button");
startCropBtn.type = "button";
startCropBtn.textContent = "Start Crop";

const applyCropBtn = document.createElement("button");
applyCropBtn.type = "button";
applyCropBtn.textContent = "Apply Crop";

const cancelCropBtn = document.createElement("button");
cancelCropBtn.type = "button";
cancelCropBtn.textContent = "Cancel Crop";

cropControls.append(
    startCropBtn,
    applyCropBtn,
    cancelCropBtn
);

const imageActions = imagePanel.querySelector(".image-actions");

if (imageActions) {
    imageActions.before(cropControls);
} else {
    imagePanel.appendChild(cropControls);
}



function openImageEditor(image) {
    const source = new Image();

    source.onload = () => {
        workingCanvas = document.createElement("canvas");

        workingCanvas.width = source.naturalWidth;
        workingCanvas.height = source.naturalHeight;

        const context = workingCanvas.getContext("2d");

        context.drawImage(source, 0, 0);

        imageWidth.value = source.naturalWidth;
        imageHeight.value = source.naturalHeight;

        cropMode = false;
        cropDragging = false;
        cropRect = null;

        drawImageCanvas();

        imagePanel.hidden = false;

        setStatus("Image editor opened");
    };

    source.onerror = () => {
        setStatus("Could not open this image");
    };

    source.src = image.src;
}


function drawImageCanvas() {
    if (!workingCanvas) {
        return;
    }

    imageCanvas.width = workingCanvas.width;
    imageCanvas.height = workingCanvas.height;

    const context = imageCanvas.getContext("2d");

    context.drawImage(workingCanvas, 0, 0);

    if (cropRect && cropMode) {

        const { x, y, width, height } = cropRect;

        if (width > 1 && height > 1) {

            context.fillStyle = "rgba(0, 0, 0, 0.45)";

            context.fillRect(
                0,
                0,
                imageCanvas.width,
                imageCanvas.height
            );

            context.clearRect(
                x,
                y,
                width,
                height
            );

            context.drawImage(
                workingCanvas,
                x,
                y,
                width,
                height,
                x,
                y,
                width,
                height
            );

            context.strokeStyle = "#111";
            context.lineWidth = 2;

            context.strokeRect(
                x,
                y,
                width,
                height
            );
        }
    }
}

function getCanvasPosition(event) {
    const rect = imageCanvas.getBoundingClientRect();

    const scaleX = imageCanvas.width / rect.width;
    const scaleY = imageCanvas.height / rect.height;

    return {
        x: Math.max(
            0,
            Math.min(
                imageCanvas.width,
                (event.clientX - rect.left) * scaleX
            )
        ),

        y: Math.max(
            0,
            Math.min(
                imageCanvas.height,
                (event.clientY - rect.top) * scaleY
            )
        )
    };
}


startCropBtn.addEventListener("click", () => {
    if (!workingCanvas) {
        return;
    }

    cropMode = true;
    cropDragging = false;
    cropRect = null;

    setStatus("Drag over the image to select a crop area");

    drawImageCanvas();
});


imageCanvas.addEventListener("pointerdown", event => {
    if (!cropMode) {
        return;
    }

    event.preventDefault();

    imageCanvas.setPointerCapture(event.pointerId);

    const point = getCanvasPosition(event);

    cropRect = {
        x: point.x,
        y: point.y,
        width: 0,
        height: 0
    };

    cropDragging = true;
});


imageCanvas.addEventListener("pointermove", event => {
    if (!cropMode || !cropDragging || !cropRect) {
        return;
    }

    const point = getCanvasPosition(event);

    const startX = cropRect.startX ?? cropRect.x;
    const startY = cropRect.startY ?? cropRect.y;

    if (cropRect.startX === undefined) {
        cropRect.startX = startX;
        cropRect.startY = startY;
    }

    cropRect = {
        ...cropRect,
        x: Math.min(startX, point.x),
        y: Math.min(startY, point.y),
        width: Math.abs(point.x - startX),
        height: Math.abs(point.y - startY),
        startX,
        startY
    };

    drawImageCanvas();
});


imageCanvas.addEventListener("pointerup", () => {
    if (!cropDragging) {
        return;
    }

    cropDragging = false;

    setStatus("Crop area selected");

    drawImageCanvas();
});

applyCropBtn.addEventListener("click", () => {
    if (
        !workingCanvas ||
        !cropRect ||
        cropRect.width < 2 ||
        cropRect.height < 2 ||
        cropDragging
    ) {
        setStatus("Select a crop area first");
        return;
    }

    const crop = document.createElement("canvas");

    crop.width = Math.round(cropRect.width);
    crop.height = Math.round(cropRect.height);

    const context = crop.getContext("2d");

    context.drawImage(
        workingCanvas,
        cropRect.x,
        cropRect.y,
        cropRect.width,
        cropRect.height,
        0,
        0,
        crop.width,
        crop.height
    );

    workingCanvas = crop;

    imageWidth.value = crop.width;
    imageHeight.value = crop.height;

    cropRect = null;
    cropMode = false;

    drawImageCanvas();

    setStatus("Crop applied");
});



cancelCropBtn.addEventListener("click", () => {
    cropMode = false;
    cropDragging = false;
    cropRect = null;

    drawImageCanvas();

    setStatus("Crop cancelled");
});



imageWidth.addEventListener("input", () => {
    if (!keepRatio.checked || !workingCanvas) {
        return;
    }

    const width = Number(imageWidth.value);

    if (width < 1) {
        return;
    }

    const ratio = workingCanvas.height / workingCanvas.width;

    imageHeight.value = Math.round(width * ratio);
});


imageHeight.addEventListener("input", () => {
    if (!keepRatio.checked || !workingCanvas) {
        return;
    }

    const height = Number(imageHeight.value);

    if (height < 1) {
        return;
    }

    const ratio = workingCanvas.width / workingCanvas.height;

    imageWidth.value = Math.round(height * ratio);
});



applyImageBtn.addEventListener("click", () => {
    if (!workingCanvas || !selectedImage) {
        return;
    }

    const width = Number(imageWidth.value);
    const height = Number(imageHeight.value);

    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1 ||
        width > 12000 ||
        height > 12000
    ) {
        alert("Enter a valid image size.");
        return;
    }

    const output = document.createElement("canvas");

    output.width = width;
    output.height = height;

    const context = output.getContext("2d");

    context.drawImage(
        workingCanvas,
        0,
        0,
        width,
        height
    );

    try {

        const result = output.toDataURL("image/png");

        selectedImage.src = result;
        selectedImage.width = width;
        selectedImage.height = height;

        imagePanel.hidden = true;

        workingCanvas = null;
        cropRect = null;
        cropMode = false;

        updateCounts();

        setStatus("Image changes saved");

    } catch (error) {

        console.error(error);

        setStatus("Could not save this image");

    }
});


cancelImageBtn.addEventListener("click", () => {
    imagePanel.hidden = true;

    workingCanvas = null;
    cropRect = null;
    cropMode = false;
    cropDragging = false;

    setStatus("Image editing cancelled");
});



downloadTxtBtn.addEventListener("click", () => {
    const copy = editor.cloneNode(true);

    copy.querySelectorAll(".page-break").forEach(element => {
        element.replaceWith(
            document.createTextNode(
                "\n\n--- Page Break ---\n\n"
            )
        );
    });

    copy.querySelectorAll("img").forEach(image => {
        const description = image.alt
            ? `[Image: ${image.alt}]`
            : "[Image]";

        image.replaceWith(
            document.createTextNode(description)
        );
    });

    const text = copy.innerText
        .replace(/\u00a0/g, " ")
        .trimEnd();

    let filename = documentName.value.trim();

    if (!filename) {
        filename = "Untitled document";
    }

    filename = filename
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
        .replace(/\.txt$/i, "");

    const blob = new Blob(
        [text],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `${filename}.txt`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    setStatus("Document downloaded");
});


newDocumentBtn.addEventListener("click", () => {
    const hasContent =
        editor.innerText.trim().length > 0 ||
        editor.querySelector("img, .page-break");

    if (hasContent) {

        const confirmed = confirm(
            "Start a new document? Your current writing will be cleared."
        );

        if (!confirmed) {
            return;
        }
    }

    editor.innerHTML = "<p><br></p>";

    documentName.value = "Untitled document";

    savedRange = null;
    selectedImage = null;

    lastSearch = "";
    searchPosition = 0;

    updateCounts();

    setStatus("New document");
});


editor.addEventListener("input", () => {
    updateCounts();
    setStatus("Editing...");
});

editor.addEventListener("keyup", saveSelection);
editor.addEventListener("mouseup", saveSelection);


document.addEventListener("keydown", event => {

    const control = event.ctrlKey || event.metaKey;

    if (control && event.key.toLowerCase() === "s") {
        event.preventDefault();
        downloadTxtBtn.click();
    }

    if (control && event.key.toLowerCase() === "f") {
        event.preventDefault();

        findPanel.hidden = false;

        findText.focus();
        findText.select();
    }
    if (
        control &&
        event.shiftKey &&
        event.key.toLowerCase() === "v"
    ) {
        event.preventDefault();
        pastePlainText();
    }
    if (
        control &&
        event.key === "Enter" &&
        editor.contains(document.activeElement)
    ) {
        event.preventDefault();
        insertPageBreakBtn.click();
    }

    if (
        event.key === "Escape" &&
        !imagePanel.hidden
    ) {
        imagePanel.hidden = true;
        workingCanvas = null;
        cropMode = false;
        cropRect = null;

        setStatus("Image editor closed");
    }

});

updateCounts();

setStatus("Ready");
