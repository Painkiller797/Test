"""Reads iCal calendars and writes the booked nights to availability.json.

The calendar links come from the ICAL_URLS environment variable (one per line) and are
never printed. Only dates are kept: no guest names. On any error nothing is written.
"""
import datetime as dt, json, os, re, sys, urllib.request

def ranges(text, today):
    if "BEGIN:VCALENDAR" not in text or "END:VCALENDAR" not in text:
        raise ValueError("not a complete calendar")
    text = re.sub(r"\r?\n[ \t]", "", text)  # unfold long lines
    for ev in re.findall(r"BEGIN:VEVENT(.*?)END:VEVENT", text, re.S):
        if re.search(r"^STATUS:CANCELLED", ev, re.M):
            continue
        a, b = (re.search(rf"^{k}[^:\r\n]*:(\d{{4}})(\d\d)(\d\d)", ev, re.M) for k in ("DTSTART", "DTEND"))
        if not a:
            raise ValueError("event without a start date")
        start = dt.date(*map(int, a.groups()))
        end = dt.date(*map(int, b.groups())) if b else start
        end = max(end, start + dt.timedelta(1))
        # Airbnb also blocks "today" and the last day of its one-year window: not real stays.
        away = (start - today).days
        if "(Not available)" in ev and (end - start).days == 1 and (away <= 1 or away >= 364):
            continue
        yield start, end

def merge(rs, today):
    out = []
    for a, b in sorted(r for r in rs if r[1] > today):
        if out and a <= out[-1][1]:
            out[-1][1] = max(b, out[-1][1])
        else:
            out.append([a, b])
    return [[a.isoformat(), b.isoformat()] for a, b in out]

def main(path="availability.json"):
    urls = os.environ.get("ICAL_URLS", "").split()
    if not urls:
        print("ICAL_URLS is not set; nothing to do."); return 0
    found, today = [], dt.date.today()
    for i, u in enumerate(urls, 1):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "calendar-sync"}), timeout=30) as r:
                found += ranges(r.read().decode("utf-8", "replace"), today)
        except Exception as e:  # keep the link out of the public log
            print(f"Calendar {i} could not be read ({type(e).__name__}); availability left as it was."); return 1
    with open(path) as f:
        old = json.load(f)
    manual = old.get("manual", [])  # stays added by hand, kept whatever the calendars say
    booked = merge(found + [tuple(map(dt.date.fromisoformat, r)) for r in manual], today)
    if old.get("booked") == booked:
        print("No change."); return 0
    with open(path, "w") as f:
        json.dump({"updated": today.isoformat(), "booked": booked, "manual": manual}, f); f.write("\n")
    print(f"Updated: {len(booked)} booked periods."); return 0

if __name__ == "__main__":
    sys.exit(main())
