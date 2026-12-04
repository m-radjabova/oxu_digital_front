export const calendarStyles = {
  ".teacher-calendar": {
    "color": "var(--color-text-primary,var(--color-brand-900))"
  },
  ".cal-layout": {
    "display": "grid",
    "gridTemplateColumns": "minmax(0,1fr) minmax(240px,280px)",
    "gap": "20px",
    "alignItems": "start"
  },
  ".cal-board,.cal-agenda": {
    "background": "var(--color-surface,#fff)",
    "border": "1px solid var(--color-border,var(--color-brand-200))",
    "borderRadius": "var(--radius-panel)",
    "overflow": "hidden",
    "boxShadow": "none"
  },
  ".cal-toolbar": {
    "display": "flex",
    "justifyContent": "space-between",
    "alignItems": "center",
    "gap": "16px",
    "padding": "22px 20px 16px",
    "flexWrap": "wrap"
  },
  ".cal-period,.cal-tools,.cal-arrows": {
    "display": "flex",
    "alignItems": "center",
    "gap": "12px"
  },
  ".cal-period h2": {
    "fontSize": "19px",
    "fontWeight": "750",
    "textTransform": "capitalize"
  },
  ".cal-arrows": {
    "gap": "2px"
  },
  ".cal-arrows button": {
    "width": "44px",
    "height": "44px",
    "display": "grid",
    "placeItems": "center",
    "borderRadius": "8px"
  },
  ".cal-arrows button:hover": {
    "background": "var(--color-slate-100,var(--color-brand-50))"
  },
  ".cal-today": {
    "border": "1px solid var(--color-border,var(--color-brand-200))",
    "padding": "8px 14px",
    "borderRadius": "9px",
    "fontSize": "13px",
    "fontWeight": "600",
    "minHeight": "44px"
  },
  ".cal-switch": {
    "display": "flex",
    "background": "var(--color-slate-100,var(--color-brand-50))",
    "padding": "4px",
    "borderRadius": "11px",
    "gap": "3px"
  },
  ".cal-switch button": {
    "padding": "6px 16px",
    "borderRadius": "8px",
    "fontSize": "13px",
    "minHeight": "44px"
  },
  ".cal-switch button[aria-pressed=true]": {
    "background": "var(--color-action-primary)",
    "boxShadow": "none",
    "fontWeight": "700",
    "color": "white"
  },
  ".cal-filters": {
    "display": "flex",
    "flexWrap": "wrap",
    "gap": "6px",
    "padding": "0 20px 18px"
  },
  ".cal-filters button": {
    "display": "flex",
    "alignItems": "center",
    "gap": "7px",
    "fontSize": "12px",
    "padding": "7px 10px",
    "borderRadius": "8px",
    "border": "1px solid transparent",
    "color": "var(--color-text-secondary,var(--color-slate-500))",
    "minHeight": "44px"
  },
  ".cal-filters button[aria-pressed=true]": {
    "background": "var(--color-slate-100,var(--color-brand-50))",
    "borderColor": "var(--color-border,var(--color-brand-200))",
    "fontWeight": "700",
    "color": "inherit"
  },
  ".cal-dot": {
    "display": "inline-block",
    "width": "7px",
    "height": "7px",
    "borderRadius": "50%",
    "flexShrink": "0"
  },
  ".cal-dot.lesson": {
    "background": "var(--color-brand-600)"
  },
  ".cal-dot.conference": {
    "background": "var(--color-green-600)"
  },
  ".cal-dot.deadline": {
    "background": "var(--color-amber-500)"
  },
  ".cal-grid-wrap": {
    "position": "relative"
  },
  ".cal-weekdays,.cal-grid": {
    "display": "grid",
    "gridTemplateColumns": "repeat(7,minmax(0,1fr))"
  },
  ".cal-weekdays": {
    "borderTop": "1px solid var(--color-border,var(--color-brand-100))",
    "background": "var(--color-slate-50,var(--color-brand-50))"
  },
  ".cal-weekdays span": {
    "padding": "12px",
    "textAlign": "center",
    "fontSize": "11px",
    "fontWeight": "700",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-weekdays span:nth-last-of-type(-n+2)": {
    "color": "var(--color-amber-500)"
  },
  ".cal-grid": {
    "borderTop": "1px solid var(--color-border,var(--color-brand-100))"
  },
  ".cal-day": {
    "minHeight": "122px",
    "padding": "8px",
    "overflow": "hidden",
    "textAlign": "left",
    "borderRight": "1px solid var(--color-border,var(--color-brand-100))",
    "borderBottom": "1px solid var(--color-border,var(--color-brand-100))",
    "transition": "background .15s",
    "position": "relative"
  },
  ".cal-day:nth-of-type(7n)": {
    "borderRight": "0"
  },
  ".cal-day:hover": {
    "background": "var(--color-slate-50,var(--color-brand-50))"
  },
  ".cal-day.selected": {
    "background": "var(--color-blue-50,var(--color-brand-50))",
    "boxShadow": "inset 0 0 0 2px var(--color-brand-600)",
    "zIndex": "1"
  },
  ".cal-day.outside": {
    "opacity": ".42"
  },
  ".cal-day-top": {
    "display": "flex",
    "justifyContent": "space-between",
    "alignItems": "center",
    "marginBottom": "6px"
  },
  ".cal-number": {
    "width": "27px",
    "height": "27px",
    "display": "grid",
    "placeItems": "center",
    "fontSize": "12px",
    "fontWeight": "600",
    "borderRadius": "50%"
  },
  ".cal-number.is-today": {
    "background": "var(--color-action-primary,var(--color-brand-900))",
    "color": "white"
  },
  ".cal-count": {
    "fontSize": "10px",
    "color": "var(--color-text-secondary,var(--color-slate-500))",
    "paddingRight": "3px"
  },
  ".cal-day-items": {
    "display": "flex",
    "flexDirection": "column",
    "gap": "4px"
  },
  ".cal-event": {
    "display": "block",
    "borderLeft": "2px solid var(--color-brand-600)",
    "background": "var(--color-brand-50)",
    "color": "var(--color-brand-800)",
    "borderRadius": "4px",
    "padding": "4px 6px",
    "fontSize": "10px",
    "textAlign": "left",
    "lineHeight": "1.5"
  },
  ".cal-event>span": {
    "display": "block",
    "whiteSpace": "nowrap",
    "overflow": "hidden",
    "textOverflow": "ellipsis",
    "fontWeight": "600"
  },
  ".cal-event.conference": {
    "borderColor": "var(--color-green-600)",
    "background": "var(--color-green-100)",
    "color": "var(--color-green-700)"
  },
  ".cal-event.deadline": {
    "borderColor": "var(--color-amber-500)",
    "background": "var(--color-amber-100)",
    "color": "var(--color-amber-700)"
  },
  ".cal-event small": {
    "display": "block",
    "fontSize": "10px"
  },
  ".cal-more": {
    "fontSize": "10px",
    "color": "var(--color-text-secondary,var(--color-slate-500))",
    "padding": "2px"
  },
  ".cal-mobile-dots": {
    "display": "none"
  },
  ".week .cal-day": {
    "minHeight": "340px"
  },
  ".week .cal-event>span": {
    "whiteSpace": "normal"
  },
  ".cal-hint": {
    "padding": "12px 20px",
    "fontSize": "11px",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-agenda": {
    "padding": "22px",
    "position": "sticky",
    "top": "84px"
  },
  ".cal-agenda-heading": {
    "borderBottom": "1px solid var(--color-border,var(--color-brand-100))",
    "paddingBottom": "18px"
  },
  ".cal-eyebrow": {
    "fontSize": "10px",
    "textTransform": "uppercase",
    "letterSpacing": "1.3px",
    "fontWeight": "700",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-agenda h2": {
    "fontSize": "19px",
    "fontWeight": "750",
    "margin": "6px 0"
  },
  ".cal-muted": {
    "fontSize": "12px",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-agenda-list": {
    "padding": "16px 0",
    "maxHeight": "520px",
    "overflow": "auto"
  },
  ".cal-agenda-event": {
    "border": "1px solid var(--color-border,var(--color-brand-100))",
    "borderLeft": "3px solid var(--color-brand-600)",
    "borderRadius": "10px",
    "padding": "13px",
    "marginBottom": "10px"
  },
  ".cal-agenda-event.conference": {
    "borderLeftColor": "var(--color-green-600)"
  },
  ".cal-agenda-event.deadline": {
    "borderLeftColor": "var(--color-amber-500)"
  },
  ".cal-event-label": {
    "display": "flex",
    "alignItems": "center",
    "gap": "6px",
    "fontSize": "10px",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-agenda-event h3": {
    "fontSize": "13px",
    "fontWeight": "700",
    "margin": "7px 0"
  },
  ".cal-agenda-event p": {
    "fontSize": "12px",
    "lineHeight": "1.7",
    "color": "var(--color-text-secondary,var(--color-slate-500))",
    "overflowWrap": "anywhere"
  },
  ".cal-delete": {
    "fontSize": "11px",
    "color": "var(--color-red-500)",
    "marginTop": "10px"
  },
  ".cal-private": {
    "fontSize": "10px",
    "lineHeight": "1.7",
    "color": "var(--color-text-secondary,var(--color-slate-500))",
    "marginTop": "12px"
  },
  ".cal-empty": {
    "textAlign": "center",
    "padding": "30px 8px",
    "color": "var(--color-text-secondary,var(--color-slate-500))"
  },
  ".cal-empty>svg": {
    "fontSize": "34px",
    "opacity": ".45",
    "marginBottom": "10px"
  },
  ".cal-empty h3": {
    "fontSize": "13px",
    "fontWeight": "600",
    "marginBottom": "8px"
  },
  ".cal-empty p": {
    "fontSize": "12px",
    "lineHeight": "1.8",
    "marginBottom": "12px"
  },
  ".cal-loading": {
    "opacity": ".25",
    "pointerEvents": "none"
  },
  ".cal-loading-label": {
    "position": "absolute",
    "inset": "45% 0 auto",
    "textAlign": "center",
    "fontSize": "13px"
  },
  ".cal-message": {
    "display": "flex",
    "justifyContent": "space-between",
    "border": "1px solid var(--color-green-200)",
    "background": "var(--color-green-50)",
    "borderRadius": "12px",
    "padding": "12px 16px",
    "fontSize": "13px",
    "color": "var(--color-green-700)"
  },
  ".teacher-calendar button:focus-visible": {
    "outline": "2px solid var(--color-brand-600)",
    "outlineOffset": "-2px"
  },
  "@media (max-width:1200px)": {
    ".cal-layout": {
      "gridTemplateColumns": "minmax(0,1fr)"
    },
    ".cal-agenda": {
      "position": "static"
    },
    ".cal-agenda-list": {
      "maxHeight": "none",
      "display": "grid",
      "gridTemplateColumns": "repeat(2,minmax(0,1fr))",
      "gap": "10px"
    },
    ".cal-agenda-list>.cal-empty": {
      "gridColumn": "1/-1"
    },
    ".cal-agenda-event": {
      "margin": "0"
    }
  },
  "@media (max-width:640px)": {
    ".cal-toolbar": {
      "padding": "16px 12px",
      "gap": "12px"
    },
    ".cal-period": {
      "gap": "6px"
    },
    ".cal-period h2": {
      "fontSize": "15px"
    },
    ".cal-tools": {
      "width": "100%",
      "justifyContent": "space-between"
    },
    ".cal-filters": {
      "padding": "0 10px 12px",
      "gap": "2px"
    },
    ".cal-filters button": {
      "fontSize": "10px",
      "padding": "6px",
      "minHeight": "44px"
    },
    ".cal-weekdays span": {
      "padding": "10px 2px"
    },
    ".cal-day": {
      "minHeight": "66px",
      "padding": "4px"
    },
    ".cal-day-top": {
      "justifyContent": "center"
    },
    ".cal-count,.cal-day-items": {
      "display": "none"
    },
    ".cal-mobile-dots": {
      "display": "flex",
      "gap": "3px",
      "justifyContent": "center"
    },
    ".cal-mobile-dots .cal-dot": {
      "width": "4px",
      "height": "4px"
    },
    ".cal-hint": {
      "fontSize": "10px",
      "padding": "12px"
    },
    ".cal-agenda": {
      "padding": "16px"
    },
    ".cal-agenda-list": {
      "gridTemplateColumns": "1fr"
    },
    ".week .cal-day": {
      "minHeight": "90px"
    },
    ".cal-board,.cal-agenda": {
      "borderRadius": "var(--radius-panel)",
      "boxShadow": "none"
    },
    ".cal-skeleton-number": {
      "width": "22px",
      "height": "22px",
      "margin": "2px auto 10px"
    },
    ".cal-skeleton-events": {
      "display": "none"
    },
    ".cal-skeleton-mobile": {
      "display": "flex",
      "justifyContent": "center"
    }
  },
  ".cal-skeleton-day": {
    "pointerEvents": "none"
  },
  ".cal-skeleton-number": {
    "width": "24px",
    "height": "24px",
    "borderRadius": "50%",
    "margin": "2px 0 14px"
  },
  ".cal-skeleton-events": {
    "display": "flex",
    "flexDirection": "column",
    "gap": "7px"
  },
  ".cal-skeleton-mobile": {
    "display": "none"
  },
  ".cal-agenda-skeleton": {
    "width": "100%"
  },
  ".cal-agenda-skeleton .cal-agenda-event": {
    "borderLeftColor": "var(--color-border,var(--color-brand-100))",
    "marginBottom": "12px"
  }
} as const
