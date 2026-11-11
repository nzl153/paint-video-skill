# 《一圈》混音配置：在 music 目录下 python -I ../tools/mixdesk.py mix.py
import os
# 分轨是 render-audio.mjs --stem=组名 出的干声，留了 -6 dB 余量，gain 先补回来
MIX = dict(
    stems='../out/music/stems', out='../out/music/yiquan.wav',
    regions=[0, 13.56, 18.89, 39.76, 59.76, 79.11, 97.3, 103.73, 116.14, 135.34, 155],
    # 各段想要的相对响度：引子、灯壁、春、夏、秋、冬、停住、回来、高潮、尾声
    rel=[-1.5, 0, 2, 4, 5.5, -3.5, -9, 0.5, 8, -3],
    tracks=dict(
        strings=dict(gain=24, eq=[('hp', 60), ('peak', 280, -1.5, 1), ('peak', 2800, 1, 1), ('high', 9000, 2)],
                     comp=dict(thr=-22, ratio=1.8, att=40, rel=300, rms=True), send=dict(hall=-8), width=1.2),
        solo=dict(gain=5, eq=[('hp', 120), ('peak', 420, -1.5, 1.2), ('peak', 3200, 1.5, 1), ('high', 10000, 1.5)],
                  comp=dict(thr=-20, ratio=2.2, att=25, rel=200, rms=True, makeup=1), send=dict(hall=-9)),
        winds=dict(gain=2, eq=[('hp', 90), ('peak', 250, -2, 1), ('high', 6000, -1.5)],
                   comp=dict(thr=-24, ratio=2, att=40, rel=300, rms=True), send=dict(hall=-6), width=1.1),
        keys=dict(gain=2, eq=[('hp', 45), ('peak', 300, -1, 1), ('high', 8000, 1.5)], send=dict(hall=-11), width=1.15),
        pizz=dict(gain=6, eq=[('hp', 45), ('peak', 90, 1.5, 1), ('peak', 2500, 1, 1)],
                  comp=dict(thr=-18, ratio=2.5, att=15, rel=120), send=dict(hall=-12)),
        perc=dict(gain=15, eq=[('hp', 30), ('peak', 70, 2, 1), ('peak', 350, -2, 1.2)], send=dict(hall=-9)),
    ),
    # hall：原片用的是 Bricasti M7「Concert Hall」脉冲响应（Samplicity 免费库，自己下载后用 HALL_IR 指过去）；不给就用算出来的 2.6 秒混响
    reverbs=dict(hall=dict(ir=dict(file=os.environ['HALL_IR'], pre=0.018) if os.environ.get('HALL_IR') else dict(rt60=2.6, pre=0.02), eq=[('hp', 220), ('lp', 8000)], ret=0)),
    master=dict(eq=[('hp', 25)],
                comp=dict(thr=-15, ratio=1.7, att=40, rel=250, rms=True, sc_hp=120),
                eq2=[('low', 90, 0.5), ('peak', 3000, 0.5, 0.8), ('high', 11000, 1.2)], ceil=-1.5, rel=120),
    lufs=-16, fade=2.5,
)
