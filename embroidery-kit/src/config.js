// 《绣鸟》：绷子上绣出青花梅瓶、梅枝和小鸟，点睛断线，鸟飞出绷子又飞回来。95 秒，节拍网格 108.1 BPM
// 原片配一首现成的歌，kit 里不带音频；要配自己的曲子就改 bpm/offset，--audio=曲子.wav 混进成片
const PROJECT = { duration: 95, bpm: 108.1, offset: 0.411, size: [1920, 1080] };
const DUR = PROJECT.duration;
const BT = b => PROJECT.offset + 60 / PROJECT.bpm * b;
