export default function BrandMark({ size = 40, tagline }) {
    return (
        <span className="brand" dir="ltr">
            <img src="/logo.png" alt="" width={size} height={size} className="brand__logo" draggable={false} />
            <span className="brand__text">
                <span className="brand__name">NA Interactive</span>
                {tagline && <span className="brand__tagline">{tagline}</span>}
            </span>
        </span>
    );
}
