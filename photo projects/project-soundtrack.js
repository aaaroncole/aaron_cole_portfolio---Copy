const soundtrack = document.querySelector('.project-soundtrack');
const player = soundtrack.querySelector('.project-soundtrack-player');
const embed = soundtrack.querySelector('template');

function updateSoundtrack() {
    if (!soundtrack.open) {
        player.replaceChildren();
    } else if (!player.firstElementChild) {
        player.append(embed.content.cloneNode(true));
    }
}

soundtrack.addEventListener('toggle', updateSoundtrack);
updateSoundtrack();
