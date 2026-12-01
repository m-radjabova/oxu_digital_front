import type { Interpolation, Theme } from '@emotion/react'

// Material UI global styles preserve the existing responsive layout.
export const articleEntryStyles = [
  {
    ".article-entry": {
      "--ae-purple": "var(--color-brand-500)",
      "color": "var(--color-slate-900)",
      "padding": "12px 0 24px"
    }
  },
  {
    ".ae-heading": {
      "display": "flex",
      "gap": "18px",
      "alignItems": "center",
      "padding": "4px 0 28px",
      "borderBottom": "1px solid var(--color-brand-100)"
    }
  },
  {
    ".ae-heading>svg": {
      "fontSize": "48px",
      "color": "var(--ae-purple)"
    }
  },
  {
    ".ae-heading h1": {
      "fontSize": "clamp(24px,2vw,34px)",
      "fontWeight": "800",
      "letterSpacing": "-.03em"
    }
  },
  {
    ".ae-heading p": {
      "marginTop": "4px",
      "color": "var(--color-slate-500)",
      "fontSize": "14px"
    }
  },
  {
    ".ae-steps": {
      "display": "grid",
      "gridTemplateColumns": "repeat(3,1fr)",
      "gap": "18px",
      "padding": "26px 0 30px"
    }
  },
  {
    ".ae-steps li": {
      "display": "flex",
      "alignItems": "center",
      "gap": "14px",
      "padding": "16px",
      "borderRadius": "24px"
    }
  },
  {
    ".ae-steps li>span": {
      "display": "grid",
      "placeItems": "center",
      "flexShrink": "0",
      "width": "44px",
      "height": "44px",
      "borderRadius": "50%",
      "background": "var(--color-brand-100)",
      "color": "var(--color-slate-500)",
      "border": "1px solid var(--color-brand-200)",
      "fontSize": "22px"
    }
  },
  {
    ".ae-steps b": {
      "display": "block",
      "fontSize": "14px"
    }
  },
  {
    ".ae-steps small": {
      "display": "block",
      "fontSize": "12px",
      "color": "var(--color-slate-500)",
      "marginTop": "3px"
    }
  },
  {
    ".ae-steps .active": {
      "background": "linear-gradient(110deg,var(--color-brand-100),var(--color-brand-100))",
      "color": "var(--color-brand-600)"
    }
  },
  {
    ".ae-steps .active>span,.ae-steps .complete>span": {
      "background": "var(--ae-purple)",
      "color": "white",
      "border": "3px solid white",
      "boxShadow": "0 3px 12px color-mix(in srgb, var(--color-brand-500) 16.9%, transparent)"
    }
  },
  {
    ".ae-layout": {
      "display": "grid",
      "gridTemplateColumns": "minmax(0,1.8fr) minmax(240px,.95fr) minmax(220px,.85fr)",
      "gap": "20px",
      "alignItems": "start"
    }
  },
  {
    ".ae-panel": {
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "20px",
      "background": "var(--color-surface,white)",
      "boxShadow": "0 6px 22px color-mix(in srgb, var(--color-brand-500) 3.1%, transparent)",
      "overflow": "hidden",
      "minWidth": "0"
    }
  },
  {
    ".ae-panel h2": {
      "fontSize": "16px",
      "fontWeight": "750",
      "padding": "22px 24px",
      "background": "linear-gradient(110deg,var(--color-brand-50),var(--color-brand-50))",
      "borderBottom": "1px solid var(--color-brand-100)"
    }
  },
  {
    ".ae-fields": {
      "display": "grid",
      "gridTemplateColumns": "repeat(2,minmax(0,1fr))",
      "gap": "24px 20px",
      "padding": "26px 24px",
      "minWidth": "0"
    }
  },
  {
    ".ae-fields[hidden]": {
      "display": "none"
    }
  },
  {
    ".ae-fields input,.ae-fields select": {
      "borderColor": "var(--color-brand-200)",
      "borderRadius": "12px",
      "boxShadow": "none"
    }
  },
  {
    ".ae-fields input:focus,.ae-fields select:focus": {
      "borderColor": "var(--color-brand-400)",
      "outline": "2px solid var(--color-brand-100)"
    }
  },
  {
    ".ae-fields label": {
      "fontSize": "13px"
    }
  },
  {
    ".ae-middle,.ae-guide": {
      "display": "grid",
      "gap": "20px",
      "minWidth": "0"
    }
  },
  {
    ".ae-panel-body": {
      "padding": "22px"
    }
  },
  {
    ".ae-panel-body>p": {
      "fontSize": "13px",
      "lineHeight": "1.7"
    }
  },
  {
    ".ae-score": {
      "display": "inline-block",
      "background": "var(--color-brand-100)",
      "color": "var(--color-brand-600)",
      "borderRadius": "14px",
      "fontSize": "32px",
      "padding": "10px 18px",
      "margin": "16px 0"
    }
  },
  {
    ".ae-tip": {
      "padding": "14px",
      "background": "var(--color-brand-100)",
      "borderRadius": "12px",
      "color": "var(--color-brand-600)",
      "fontSize": "13px",
      "lineHeight": "1.7"
    }
  },
  {
    ".ae-upload": {
      "position": "relative",
      "display": "flex",
      "flexDirection": "column",
      "alignItems": "center",
      "gap": "8px",
      "border": "2px dashed var(--color-brand-200)",
      "borderRadius": "14px",
      "padding": "22px 12px",
      "background": "var(--color-surface)",
      "cursor": "pointer",
      "textAlign": "center",
      "color": "var(--color-brand-700)"
    }
  },
  {
    ".ae-upload input": {
      "position": "absolute",
      "inset": "0",
      "opacity": "0",
      "width": "100%",
      "height": "100%",
      "cursor": "pointer"
    }
  },
  {
    ".ae-upload:focus-within": {
      "outline": "3px solid var(--color-brand-200)",
      "outlineOffset": "3px"
    }
  },
  {
    ".ae-upload-icon": {
      "fontSize": "34px",
      "color": "var(--ae-purple)"
    }
  },
  {
    ".ae-upload b": {
      "fontSize": "14px"
    }
  },
  {
    ".ae-upload small": {
      "fontSize": "12px"
    }
  },
  {
    ".ae-file-button": {
      "padding": "10px 16px",
      "borderRadius": "10px",
      "color": "white",
      "background": "var(--ae-purple)",
      "fontSize": "13px",
      "marginTop": "6px"
    }
  },
  {
    ".ae-file": {
      "display": "flex",
      "alignItems": "center",
      "gap": "10px",
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "12px",
      "padding": "12px",
      "marginTop": "14px"
    }
  },
  {
    ".ae-file>span": {
      "fontSize": "10px",
      "fontWeight": "800",
      "background": "var(--color-rose-100)",
      "color": "var(--color-rose-500)",
      "padding": "10px 6px",
      "borderRadius": "6px"
    }
  },
  {
    ".ae-file>div": {
      "minWidth": "0",
      "flex": "1"
    }
  },
  {
    ".ae-file b": {
      "display": "block",
      "fontSize": "12px",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".ae-file small": {
      "color": "var(--color-slate-500)",
      "fontSize": "11px"
    }
  },
  {
    ".ae-file button": {
      "fontSize": "24px",
      "color": "var(--color-rose-500)"
    }
  },
  {
    ".ae-muted": {
      "fontSize": "12px !important",
      "color": "var(--color-slate-500)",
      "marginTop": "14px",
      "lineHeight": "1.7"
    }
  },
  {
    ".ae-guide ul": {
      "display": "grid",
      "gap": "16px",
      "padding": "24px"
    }
  },
  {
    ".ae-guide li": {
      "display": "flex",
      "gap": "12px",
      "fontSize": "13px",
      "lineHeight": "1.6"
    }
  },
  {
    ".ae-guide li span": {
      "display": "grid",
      "placeItems": "center",
      "flexShrink": "0",
      "width": "26px",
      "height": "26px",
      "borderRadius": "50%",
      "background": "var(--color-brand-100)",
      "color": "var(--ae-purple)",
      "fontWeight": "800"
    }
  },
  {
    ".ae-rule": {
      "display": "flex",
      "justifyContent": "space-between",
      "gap": "12px",
      "fontSize": "14px"
    }
  },
  {
    ".ae-rule b": {
      "color": "var(--ae-purple)"
    }
  },
  {
    ".ae-footer": {
      "display": "flex",
      "justifyContent": "space-between",
      "gap": "16px",
      "marginTop": "28px"
    }
  },
  {
    ".ae-footer button[type=submit]": {
      "background": "linear-gradient(120deg,var(--color-brand-400),var(--color-action-primary))",
      "borderRadius": "14px",
      "minHeight": "48px",
      "paddingInline": "26px"
    }
  },
  {
    ".ae-review": {
      "padding": "24px"
    }
  },
  {
    ".ae-review dl": {
      "margin": "18px 0"
    }
  },
  {
    ".ae-review dl>div": {
      "display": "grid",
      "gridTemplateColumns": "130px 1fr",
      "gap": "14px",
      "padding": "12px 0",
      "borderBottom": "1px solid var(--color-brand-100)",
      "fontSize": "13px"
    }
  },
  {
    ".ae-review dt": {
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ae-review dd": {
      "fontWeight": "600",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".ae-confirm": {
      "display": "flex",
      "alignItems": "start",
      "gap": "10px",
      "fontSize": "13px",
      "lineHeight": "1.6"
    }
  },
  {
    ".ae-confirm input": {
      "marginTop": "4px",
      "accentColor": "var(--ae-purple)"
    }
  },
  {
    "@media (max-width:1400px)": {
      ".ae-layout": {
        "gridTemplateColumns": "minmax(0,1.7fr) minmax(240px,1fr)"
      },
      ".ae-guide": {
        "gridColumn": "1/-1",
        "gridTemplateColumns": "1.7fr 1fr"
      },
      ".ae-guide ul": {
        "gridTemplateColumns": "repeat(2,1fr)"
      }
    }
  },
  {
    "@media (max-width:850px)": {
      ".ae-layout": {
        "gridTemplateColumns": "1fr"
      },
      ".ae-guide": {
        "gridTemplateColumns": "1fr",
        "gridColumn": "auto"
      },
      ".ae-middle": {
        "gridTemplateColumns": "1fr 1fr"
      },
      ".ae-steps": {
        "gap": "6px"
      },
      ".ae-steps li": {
        "padding": "10px",
        "gap": "8px"
      },
      ".ae-steps small": {
        "display": "none"
      },
      ".ae-steps b": {
        "fontSize": "12px"
      },
      ".ae-steps li>span": {
        "width": "32px",
        "height": "32px",
        "fontSize": "16px"
      }
    }
  },
  {
    "@media (max-width:540px)": {
      ".ae-fields,.ae-middle,.ae-guide ul": {
        "gridTemplateColumns": "1fr"
      },
      ".ae-steps li": {
        "flexDirection": "column",
        "textAlign": "center",
        "padding": "8px 4px"
      },
      ".ae-panel h2": {
        "padding": "18px"
      },
      ".ae-fields": {
        "padding": "20px 18px"
      },
      ".ae-heading": {
        "gap": "12px"
      },
      ".ae-heading p": {
        "fontSize": "12px"
      },
      ".ae-review dl>div": {
        "gridTemplateColumns": "100px 1fr"
      },
      ".ae-footer button": {
        "fontSize": "12px",
        "paddingInline": "14px !important"
      }
    }
  },
  {
    ".article-entry": {
      "padding": "0 0 24px"
    }
  },
  {
    ".ae-steps": {
      "gap": "12px",
      "padding": "8px 0 18px"
    }
  },
  {
    ".ae-steps li": {
      "padding": "12px",
      "borderRadius": "16px"
    }
  },
  {
    ".ae-layout": {
      "gap": "16px"
    }
  },
  {
    ".ae-panel h2": {
      "padding": "16px 20px"
    }
  },
  {
    ".ae-fields": {
      "gap": "18px",
      "padding": "20px"
    }
  },
  {
    ".ae-panel-body": {
      "padding": "18px"
    }
  },
  {
    ".ae-score": {
      "fontSize": "26px",
      "padding": "8px 14px",
      "margin": "12px 0"
    }
  },
  {
    ".ae-guide ul": {
      "padding": "18px",
      "gap": "12px"
    }
  },
  {
    ".ae-footer": {
      "marginTop": "20px"
    }
  },
  {
    "@media (max-width:540px)": {
      ".ae-steps": {
        "gap": "4px",
        "padding": "4px 0 14px"
      },
      ".ae-steps li": {
        "padding": "7px 3px"
      },
      ".ae-steps b": {
        "fontSize": "11px",
        "lineHeight": "1.35"
      },
      ".ae-panel h2": {
        "padding": "14px 16px"
      },
      ".ae-fields": {
        "gap": "16px",
        "padding": "16px"
      },
      ".ae-panel-body": {
        "padding": "16px"
      },
      ".ae-layout,.ae-middle,.ae-guide": {
        "gap": "12px"
      },
      ".ae-score": {
        "fontSize": "22px"
      },
      ".ae-footer": {
        "marginTop": "16px"
      }
    }
  }
] as Interpolation<Theme>
