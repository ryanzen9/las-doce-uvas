import Link from "next/link";
import { AzulejoTile } from "@/components/AzulejoTile";
import { Bunting } from "@/components/Bunting";
import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <div className="viewport">
      <div className="notfound-frame">
        <main className="notfound-stage">
          <AzulejoTile className="stage-tile tl" />
          <AzulejoTile className="stage-tile tr" />
          <AzulejoTile className="stage-tile bl" />
          <AzulejoTile className="stage-tile br" />
          <div className="brand notfound-brand">
            <BrandMark className="brand-mark" />
            <span className="brand-name">LAS 12 UVAS</span>
          </div>
          <div className="notfound-code">404</div>
          <h1 className="notfound-title">这颗青提被吃掉了！</h1>
          <p className="notfound-desc">
            没有找到你要看的页面或喜报。别灰心，跨年好运榜还在等你来抢占名次。
          </p>
          <Link href="/" className="festive-btn" data-tone="gold">
            <span className="festive-btn-label">回到首页 · 抢好运榜</span>
          </Link>
        </main>
        <Bunting />
      </div>
    </div>
  );
}
