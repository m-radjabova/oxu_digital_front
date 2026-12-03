import type { Interpolation, Theme } from '@emotion/react'

// Material UI global styles preserve the existing responsive layout.
export const articleListStyles = [
  {
    ".article-list": {
      "display": "grid",
      "gap": "24px",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".al-hero": {
      "position": "relative",
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "24px",
      "padding": "24px",
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "var(--radius-panel)",
      "background": "var(--color-surface)",
      "overflow": "hidden"
    }
  },
  {
    ".al-hero:after": {
      "content": "''",
      "position": "absolute",
      "width": "210px",
      "height": "210px",
      "right": "180px",
      "top": "-120px",
      "border": "35px solid color-mix(in srgb, var(--color-brand-400) 3.5%, transparent)",
      "borderRadius": "50%",
      "pointerEvents": "none",
      "display": "none"
    }
  },
  {
    ".al-hero-copy": {
      "position": "relative",
      "zIndex": "1"
    }
  },
  {
    ".al-eyebrow": {
      "fontSize": "10px",
      "fontWeight": "800",
      "letterSpacing": ".16em",
      "color": "var(--color-brand-500)"
    }
  },
  {
    ".al-hero h1": {
      "fontSize": "28px",
      "fontWeight": "600",
      "letterSpacing": "-.035em",
      "marginTop": "7px"
    }
  },
  {
    ".al-hero p": {
      "fontSize": "13px",
      "lineHeight": "1.7",
      "color": "var(--color-slate-500)",
      "marginTop": "7px"
    }
  },
  {
    ".al-create": {
      "display": "inline-flex",
      "alignItems": "center",
      "justifyContent": "center",
      "gap": "8px",
      "flexShrink": "0",
      "borderRadius": "13px",
      "background": "linear-gradient(125deg,var(--color-action-primary),var(--color-action-primary))",
      "color": "white",
      "fontSize": "13px",
      "fontWeight": "700",
      "padding": "13px 20px",
      "boxShadow": "0 5px 14px color-mix(in srgb, var(--color-brand-500) 14.9%, transparent)",
      "position": "relative",
      "zIndex": "1",
      "transition": "transform .15s,box-shadow .15s"
    }
  },
  {
    ".al-create:hover": {
      "transform": "translateY(-1px)",
      "boxShadow": "0 7px 18px color-mix(in srgb, var(--color-brand-500) 22.0%, transparent)"
    }
  },
  {
    ".al-create svg": {
      "fontSize": "20px"
    }
  },
  {
    ".al-stats": {
      "display": "grid",
      "gridTemplateColumns": "repeat(4,minmax(0,1fr))",
      "gap": "16px"
    }
  },
  {
    ".al-stat": {
      "display": "flex",
      "alignItems": "center",
      "gap": "16px",
      "background": "var(--color-surface,white)",
      "border": "1px solid var(--color-slate-200,var(--color-brand-100))",
      "borderRadius": "18px",
      "padding": "22px"
    }
  },
  {
    ".al-stat>span": {
      "display": "grid",
      "placeItems": "center",
      "width": "46px",
      "height": "46px",
      "borderRadius": "14px",
      "background": "var(--color-brand-100)",
      "color": "var(--color-brand-500)",
      "flexShrink": "0"
    }
  },
  {
    ".al-stat.pending>span": {
      "background": "var(--color-amber-100)",
      "color": "var(--color-amber-600)"
    }
  },
  {
    ".al-stat.approved>span": {
      "background": "var(--color-emerald-100)",
      "color": "var(--color-emerald-700)"
    }
  },
  {
    ".al-stat.rejected>span": {
      "background": "var(--color-rose-50)",
      "color": "var(--color-rose-500)"
    }
  },
  {
    ".al-stat small": {
      "display": "block",
      "fontSize": "12px",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".al-stat b": {
      "display": "block",
      "fontSize": "25px",
      "fontWeight": "800",
      "marginTop": "3px",
      "lineHeight": "1.2"
    }
  },
  {
    ".al-stat em": {
      "fontSize": "11px",
      "fontWeight": "500",
      "color": "var(--color-slate-400)",
      "fontStyle": "normal",
      "marginLeft": "6px"
    }
  },
  {
    ".al-panel": {
      "background": "var(--color-surface,white)",
      "border": "1px solid var(--color-slate-200,var(--color-brand-100))",
      "borderRadius": "var(--radius-panel)",
      "overflow": "hidden",
      "boxShadow": "none"
    }
  },
  {
    ".al-panel-heading": {
      "display": "flex",
      "justifyContent": "space-between",
      "gap": "20px",
      "alignItems": "center",
      "padding": "20px"
    }
  },
  {
    ".al-panel h2": {
      "fontSize": "15px",
      "fontWeight": "750"
    }
  },
  {
    ".al-panel-heading p": {
      "fontSize": "12px",
      "color": "var(--color-slate-500)",
      "marginTop": "5px"
    }
  },
  {
    ".al-count": {
      "whiteSpace": "nowrap",
      "background": "var(--color-brand-100)",
      "color": "var(--color-brand-500)",
      "padding": "7px 12px",
      "borderRadius": "9px",
      "fontSize": "11px",
      "fontWeight": "600"
    }
  },
  {
    ".al-scroll": {
      "overflowX": "auto"
    }
  },
  {
    ".al-scroll table": {
      "width": "100%",
      "borderCollapse": "collapse",
      "textAlign": "left"
    }
  },
  {
    ".al-scroll th": {
      "background": "var(--color-slate-50,var(--color-brand-50))",
      "fontSize": "12px",
      "letterSpacing": ".025em",
      "color": "var(--color-slate-500)",
      "fontWeight": "700",
      "padding": "12px 20px",
      "borderBlock": "1px solid var(--color-slate-100,var(--color-brand-100))"
    }
  },
  {
    ".al-scroll td": {
      "padding": "16px 20px",
      "borderBottom": "1px solid var(--color-slate-100,var(--color-brand-100))",
      "verticalAlign": "middle"
    }
  },
  {
    ".al-scroll tbody tr:last-child td": {
      "borderBottom": "0"
    }
  },
  {
    ".al-scroll tbody tr": {
      "transition": "background .15s"
    }
  },
  {
    ".al-scroll tbody tr:hover": {
      "background": "color-mix(in srgb, var(--color-brand-400) 1.6%, transparent)"
    }
  },
  {
    ".al-document": {
      "display": "flex",
      "alignItems": "center",
      "gap": "14px",
      "minWidth": "240px"
    }
  },
  {
    ".al-doc-icon": {
      "width": "42px",
      "height": "50px",
      "border": "1px solid var(--color-brand-100)",
      "background": "var(--color-brand-50)",
      "color": "var(--color-brand-400)",
      "display": "flex",
      "flexDirection": "column",
      "justifyContent": "center",
      "alignItems": "center",
      "borderRadius": "9px",
      "flexShrink": "0"
    }
  },
  {
    ".al-doc-icon svg": {
      "fontSize": "23px"
    }
  },
  {
    ".al-doc-icon small": {
      "fontSize": "8px",
      "letterSpacing": ".08em",
      "fontWeight": "800"
    }
  },
  {
    ".al-name": {
      "textAlign": "left",
      "fontSize": "13px",
      "fontWeight": "700",
      "color": "var(--color-slate-800)",
      "lineHeight": "1.6",
      "transition": "color .15s"
    }
  },
  {
    ".al-name:hover": {
      "color": "var(--color-brand-500)"
    }
  },
  {
    ".al-document p": {
      "fontSize": "11px",
      "color": "var(--color-slate-400)",
      "marginTop": "4px",
      "lineHeight": "1.6"
    }
  },
  {
    ".al-status": {
      "display": "inline-flex",
      "alignItems": "center",
      "gap": "6px",
      "fontSize": "12px",
      "fontWeight": "650",
      "padding": "6px 10px",
      "borderRadius": "7px",
      "whiteSpace": "nowrap"
    }
  },
  {
    ".al-status svg": {
      "fontSize": "14px"
    }
  },
  {
    ".al-status.pending": {
      "background": "var(--color-amber-100)",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".al-status.approved": {
      "background": "var(--color-emerald-100)",
      "color": "var(--color-emerald-700)"
    }
  },
  {
    ".al-status.rejected": {
      "background": "var(--color-rose-50)",
      "color": "var(--color-rose-500)"
    }
  },
  {
    ".al-note": {
      "fontSize": "11px",
      "color": "var(--color-slate-500)",
      "maxWidth": "220px",
      "marginTop": "7px"
    }
  },
  {
    ".al-archived": {
      "display": "inline-flex",
      "gap": "4px",
      "alignItems": "center",
      "fontSize": "10px",
      "color": "var(--color-slate-500)",
      "marginTop": "6px"
    }
  },
  {
    ".al-archived svg": {
      "fontSize": "12px"
    }
  },
  {
    ".al-date": {
      "whiteSpace": "nowrap"
    }
  },
  {
    ".al-date b": {
      "display": "block",
      "fontSize": "12px",
      "fontWeight": "550"
    }
  },
  {
    ".al-date small": {
      "display": "block",
      "fontSize": "10px",
      "color": "var(--color-slate-400)",
      "marginTop": "5px"
    }
  },
  {
    ".al-actions": {
      "display": "flex",
      "gap": "6px",
      "justifyContent": "flex-end"
    }
  },
  {
    ".al-actions button": {
      "display": "grid",
      "placeItems": "center",
      "width": "44px",
      "height": "44px",
      "border": "1px solid var(--color-slate-200,var(--color-brand-100))",
      "borderRadius": "9px",
      "color": "var(--color-slate-500)",
      "background": "var(--color-surface,white)",
      "transition": "color .15s,background .15s"
    }
  },
  {
    ".al-actions button:hover": {
      "color": "var(--color-brand-500)",
      "background": "var(--color-brand-50)",
      "borderColor": "var(--color-brand-200)"
    }
  },
  {
    ".al-actions svg": {
      "fontSize": "17px"
    }
  },
  {
    ".al-actions .al-delete": {
      "color": "var(--color-rose-400)"
    }
  },
  {
    ".al-actions .al-delete:hover": {
      "background": "var(--color-rose-50)",
      "borderColor": "var(--color-rose-200)",
      "color": "var(--color-rose-500)"
    }
  },
  {
    ".al-actions button:disabled": {
      "opacity": ".35",
      "cursor": "not-allowed"
    }
  },
  {
    ".al-actions .is-archived": {
      "color": "var(--color-brand-500)",
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".al-actions-heading": {
      "textAlign": "right"
    }
  },
  {
    ".al-footer": {
      "display": "flex",
      "justifyContent": "space-between",
      "gap": "12px",
      "padding": "16px 26px",
      "borderTop": "1px solid var(--color-slate-100,var(--color-brand-100))",
      "fontSize": "10px",
      "color": "var(--color-slate-400)"
    }
  },
  {
    ".al-empty": {
      "padding": "55px 24px",
      "textAlign": "center"
    }
  },
  {
    ".al-empty>svg": {
      "fontSize": "50px",
      "color": "var(--color-brand-300)"
    }
  },
  {
    ".al-empty h3": {
      "fontSize": "18px",
      "fontWeight": "700",
      "marginTop": "16px"
    }
  },
  {
    ".al-empty p": {
      "fontSize": "13px",
      "color": "var(--color-slate-500)",
      "margin": "10px 0 24px"
    }
  },
  {
    ".article-list button:focus-visible": {
      "outline": "3px solid var(--color-brand-200)",
      "outlineOffset": "3px"
    }
  },
  {
    "@media (max-width:1100px)": {
      ".al-stat": {
        "padding": "17px",
        "gap": "10px"
      },
      ".al-stat>span": {
        "width": "36px",
        "height": "36px"
      },
      ".al-scroll td,.al-scroll th": {
        "paddingInline": "16px"
      },
      ".al-document": {
        "minWidth": "200px"
      }
    }
  },
  {
    "@media (max-width:720px)": {
      ".al-hero": {
        "padding": "24px",
        "alignItems": "flex-start",
        "flexDirection": "column",
        "gap": "18px",
        "background": "var(--color-surface)",
        "borderRadius": "var(--radius-panel)"
      },
      ".al-hero h1": {
        "fontSize": "28px",
        "fontWeight": "600"
      },
      ".al-stats": {
        "gridTemplateColumns": "repeat(2,minmax(0,1fr))",
        "gap": "10px"
      },
      ".al-stat small": {
        "fontSize": "10px"
      },
      ".al-stat b": {
        "fontSize": "23px"
      },
      ".al-panel-heading": {
        "padding": "20px"
      },
      ".al-count": {
        "display": "none"
      },
      ".al-scroll table,.al-scroll tbody": {
        "display": "block"
      },
      ".al-scroll thead": {
        "display": "none"
      },
      ".al-scroll tr": {
        "display": "grid",
        "gridTemplateColumns": "1fr 1fr",
        "gap": "15px",
        "padding": "20px",
        "borderTop": "1px solid var(--color-slate-100,var(--color-brand-100))"
      },
      ".al-scroll td": {
        "display": "block",
        "border": "0",
        "padding": "0"
      },
      ".al-scroll td:first-child": {
        "gridColumn": "1/-1"
      },
      ".al-scroll td:last-child": {
        "gridColumn": "1/-1"
      },
      ".al-date": {
        "textAlign": "right"
      },
      ".al-actions": {
        "justifyContent": "flex-start",
        "gap": "10px"
      },
      ".al-actions button": {
        "width": "44px",
        "height": "44px"
      },
      ".al-footer": {
        "flexDirection": "column",
        "padding": "16px 20px"
      },
      ".al-document": {
        "minWidth": "0"
      }
    }
  },
  {
    ".article-list": {
      "gap": "16px"
    }
  },
  {
    ".article-list>.theme-fixed": {
      "marginBottom": "0"
    }
  },
  {
    "@media (max-width:640px)": {
      ".article-list": {
        "gap": "12px"
      },
      ".al-stat": {
        "padding": "14px"
      },
      ".al-panel-heading": {
        "padding": "20px"
      },
      ".al-scroll tr": {
        "padding": "16px",
        "gap": "12px"
      }
    }
  }
] as Interpolation<Theme>
