// ***** ***** ***** ***** *****
// ***** ***** ***** ***** *****
// *****
// *****    WEB COMPONENTS
// *****
// ***** ***** ***** ***** *****
// ***** ***** ***** ***** *****

interface FileInfo {
    name: string;
    size: string;
    modified: string;
}

class FolderItem extends HTMLElement {
    private loaded?: Promise<void>;

    connectedCallback() {
        const name = this.getAttribute("name") || "";
        const modified = this.getAttribute("modified") || "";

        this.innerHTML = `
            <div class="ls-row folder-name">
                <span class="ls-date">${modified}</span>
                <span class="ls-name">${name}/</span>
            </div>
            <div class="images" style="display:none"></div>
        `;

        const header = this.querySelector(".folder-name")!;
        const imagesDiv = this.querySelector(".images") as HTMLElement;

        const load = () => this.loaded ??= (async () => {
            const res = await fetch(`/gallery/${name}.json`);
            const files: FileInfo[] = await res.json();
            imagesDiv.innerHTML = files.map(f =>
                `<a href="/gallery-images/${name}/${f.name}" target="_blank"
                    data-size="${f.size}" data-modified="${f.modified}">
                    <img src="/gallery-images/${name}/${f.name}">
                </a>`
            ).join("");
        })();

        if (matchMedia("(hover: hover)").matches) {
            header.addEventListener("pointerenter", load, { once: true });
        } else {
            new IntersectionObserver((entries, obs) => {
                if (entries[0].isIntersecting) { load(); obs.disconnect(); }
            }).observe(header);
        }

        header.addEventListener("click", async () => {
            if (imagesDiv.style.display === "none") {
                await load();
                imagesDiv.style.display = "block";
            } else {
                imagesDiv.style.display = "none";
            }
        });
    }
}

customElements.define("folder-item", FolderItem);


// ***** ***** ***** ***** *****
// ***** ***** ***** ***** *****
// *****
// *****    SITE LOGIC
// *****
// ***** ***** ***** ***** *****
// ***** ***** ***** ***** *****

interface FolderInfo {
    name: string;
    modified: string;
}

fetch("/gallery.json")
    .then(r => r.json())
    .then((folders: FolderInfo[]) => {
        const list = document.getElementById("gallery-list")!;
        folders.forEach(f => {
            const el = document.createElement("folder-item");
            el.setAttribute("name", f.name);
            el.setAttribute("modified", f.modified);
            list.appendChild(el);
        });
    });