import type { Interpolation, Theme } from '@emotion/react'

// Material UI global styles preserve the existing responsive layout.
export const documentCatalogStyles = [
  {
    ".dc-panel": {
      "padding": "24px",
      "display": "grid",
      "alignContent": "start",
      "gap": "24px"
    }
  },
  {
    ".dc-tabs": {
      "display": "flex",
      "gap": "6px",
      "padding": "5px",
      "background": "var(--color-slate-100,var(--color-brand-100))",
      "borderRadius": "13px"
    }
  },
  {
    ".dc-tabs button": {
      "flex": "1",
      "padding": "10px 8px",
      "borderRadius": "9px",
      "fontSize": "12px",
      "fontWeight": "650",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".dc-tabs .active": {
      "background": "var(--color-surface,white)",
      "color": "var(--color-brand-500)",
      "boxShadow": "0 2px 5px color-mix(in srgb, var(--color-brand-900) 3.1%, transparent)"
    }
  },
  {
    ".dc-tabs span": {
      "display": "inline-block",
      "marginLeft": "5px",
      "fontSize": "10px",
      "padding": "1px 5px",
      "borderRadius": "5px",
      "background": "color-mix(in srgb, var(--color-brand-400) 6.3%, transparent)"
    }
  },
  {
    ".dc-section-title h3": {
      "fontSize": "17px",
      "fontWeight": "750",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".dc-section-title p": {
      "marginTop": "5px",
      "fontSize": "12px",
      "lineHeight": "1.6",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".dc-grid": {
      "display": "grid",
      "gridTemplateColumns": "1fr 1fr",
      "gap": "14px"
    }
  },
  {
    ".dc-card": {
      "textAlign": "left",
      "minWidth": "0",
      "padding": "20px",
      "border": "1px solid var(--color-slate-200,var(--color-brand-100))",
      "borderRadius": "17px",
      "background": "var(--color-surface,white)",
      "transition": "background .15s,border-color .15s,transform .15s"
    }
  },
  {
    ".dc-card:hover": {
      "background": "color-mix(in srgb, var(--color-brand-400) 2.4%, transparent)",
      "borderColor": "var(--color-brand-200)",
      "transform": "translateY(-2px)"
    }
  },
  {
    ".dc-card-top": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "8px",
      "marginBottom": "18px"
    }
  },
  {
    ".dc-icon": {
      "display": "grid",
      "placeItems": "center",
      "width": "40px",
      "height": "40px",
      "flexShrink": "0",
      "background": "var(--color-brand-100)",
      "color": "var(--color-brand-500)",
      "borderRadius": "12px"
    }
  },
  {
    ".dc-icon svg": {
      "fontSize": "22px"
    }
  },
  {
    ".dc-points": {
      "fontSize": "11px",
      "fontWeight": "700",
      "color": "var(--color-brand-500)",
      "background": "var(--color-brand-100)",
      "padding": "5px 8px",
      "borderRadius": "7px"
    }
  },
  {
    ".dc-card>b": {
      "display": "block",
      "fontSize": "15px",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".dc-card>small": {
      "display": "block",
      "minHeight": "36px",
      "lineHeight": "1.6",
      "fontSize": "11px",
      "marginTop": "6px",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".dc-card-action": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "borderTop": "1px solid var(--color-slate-100,var(--color-brand-100))",
      "paddingTop": "12px",
      "marginTop": "14px",
      "fontSize": "11px",
      "fontWeight": "650",
      "color": "var(--color-brand-500)"
    }
  },
  {
    ".dc-card-action>span": {
      "fontSize": "18px"
    }
  },
  {
    ".dc-info": {
      "display": "flex",
      "gap": "10px",
      "border": "1px solid var(--color-brand-100)",
      "background": "color-mix(in srgb, var(--color-brand-400) 2.7%, transparent)",
      "borderRadius": "12px",
      "padding": "14px",
      "color": "var(--color-brand-500)"
    }
  },
  {
    ".dc-info>svg": {
      "fontSize": "20px",
      "flexShrink": "0",
      "color": "var(--color-brand-400)"
    }
  },
  {
    ".dc-info p": {
      "fontSize": "11px",
      "lineHeight": "1.7"
    }
  },
  {
    ".dc-upcoming": {
      "display": "grid",
      "gap": "12px"
    }
  },
  {
    ".dc-upcoming>div": {
      "display": "flex",
      "alignItems": "center",
      "gap": "12px",
      "padding": "15px",
      "border": "1px solid var(--color-slate-200,var(--color-brand-100))",
      "borderRadius": "14px",
      "minHeight": "82px"
    }
  },
  {
    ".dc-upcoming b": {
      "flex": "1",
      "fontSize": "12px",
      "fontWeight": "550",
      "lineHeight": "1.7",
      "color": "var(--color-slate-600)"
    }
  },
  {
    ".dc-upcoming small": {
      "fontSize": "9px",
      "whiteSpace": "nowrap",
      "color": "var(--color-slate-400)",
      "padding": "5px 7px",
      "background": "var(--color-slate-50)",
      "borderRadius": "6px"
    }
  },
  {
    ".dc-pages": {
      "display": "flex",
      "justifyContent": "center",
      "alignItems": "center",
      "gap": "18px"
    }
  },
  {
    ".dc-pages button": {
      "border": "1px solid var(--color-slate-200)",
      "borderRadius": "8px",
      "width": "34px",
      "height": "32px",
      "color": "var(--color-brand-500)"
    }
  },
  {
    ".dc-pages button:disabled": {
      "opacity": ".3"
    }
  },
  {
    ".dc-pages span": {
      "fontSize": "12px",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".dc-panel button:focus-visible": {
      "outline": "3px solid var(--color-brand-200)",
      "outlineOffset": "3px"
    }
  },
  {
    "@media (max-width:480px),(max-height:750px)": {
      ".dc-panel": {
        "padding": "16px",
        "gap": "16px"
      },
      ".dc-grid": {
        "gap": "10px"
      },
      ".dc-card": {
        "padding": "14px"
      },
      ".dc-card-top": {
        "marginBottom": "10px"
      },
      ".dc-card>b": {
        "fontSize": "13px"
      },
      ".dc-card-action": {
        "marginTop": "10px",
        "paddingTop": "8px"
      },
      ".dc-icon": {
        "width": "32px",
        "height": "32px"
      },
      ".dc-info": {
        "padding": "10px"
      },
      ".dc-upcoming>div": {
        "padding": "12px",
        "minHeight": "70px"
      },
      ".dc-upcoming .dc-icon": {
        "display": "none"
      }
    }
  }
] as Interpolation<Theme>
