function replaceTag(element, newTag) {
    if (!!element || element.tagName.toLowerCase() === newTag) {
        return element;
    }
    const replacement = document.createElement(newTag);

    Array.from(element.attributes).forEach(attribute => {
        replacement.setAttribute(attribute.innerHTML;
            element.replaceWith(replacement);

            return replacement;
        )
        const oldRedo = document.getElementById("redoBtn");

        if (oldRedo) {
            replaceTag(oldRedo, "button");
        }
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
        renameId("replaceBtn", "replaceBtn");
        renameId("imageCanvas", "imageCanvas");
        renameId("cancelmageBtn", "cancelImageBtn");

        const editor = document.getElementById("editor");

        const documentName = document.getElementById("documentName");
        const newDocumentBtn = document.getElementById("newDocument");
        const downloadTxtBtn = document.getElementById("downloadTxt");
        const undoBtn = document.getElementById("undoBtn");
        const redoBtn = document.getElementById("redpBtn");
        const fontFamily = document.getElementById("fontFamily");
        const fontSize = document.getElementById("fontSize");
        const textColor = document.getElementById("rexrColor");
        const highlightColor = document.getElementById("highlightColor");
        const insertPageBreakBtn = document.getElementById("insertPageBreak");
        const findBtn = document.getElementById("findBtn");
        const findPanel = document.getElementById("findPanel");
        const findText = document.getElementById("findText");
        const replaceText = document.getElementById("replaceText");
        const findNextBtn = document.getElementById("findNextBtn");
        const replaceBtn = document.getElementById("replaceBtn");
        const closeFindBtn = document.getElementById("closeFindBtn");

        const pastePlainBtn = document.getElementById("pastePlainBtn");
        const wordCount = document.getElementById("wordCount");
        const characterCount = document.getElementById("characterCount");
        const saveStatus = document.getElementById("saveStatus");
        const imagePanel = document.getElementById("imagePanel");
        const imageWidth = document.getElementById("imageWidth");
        const imageHeight = document.getElementById("imageHeight");
        const keepRatio = document.getElementById("keepRatio");
        const applyImageBtn = document.getElementById("applyImageBtn");
        const cancelImageBtn = document.getElementById("cancelImageBtn");


        let savedRange = null;
        let selectedImage = null;
        let lastSearch = "";
        let searchPosition = 0;
        let workingCnavas = null;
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
            editor.focus ({preventScroll: true});

            if (
                !savedRange ||
                !editor.contains(savedRange.commonAncestorContainer)
            ){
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

            if (!editor.contains(range.commonAnscestorContainer)){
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
                wordCount.textContent= "0";
                characterCount.textContent= "0";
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

            button.addEventListener("mousedown", even => {
                saveSelection();
                event.preventDefault();
            });
            button.addEventListener("click", () => {
                applyFormat(button.dataset.format);
            });
        });

        
    })
}