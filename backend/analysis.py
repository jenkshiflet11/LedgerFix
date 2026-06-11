import pandas as pd
import io
import re
import math

def parse_amount(val) -> float:
    if pd.isna(val):
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    val_str = str(val).strip()
    if not val_str:
        return 0.0
    
    is_neg = False
    # Check for parentheses: (1,234.56) -> -1234.56
    if val_str.startswith('(') and val_str.endswith(')'):
        is_neg = True
        val_str = val_str[1:-1]
    elif val_str.startswith('-'):
        is_neg = True
        val_str = val_str[1:]
    
    # Remove dollar signs and commas
    val_str = val_str.replace('$', '').replace(',', '').strip()
    try:
        num = float(val_str)
        return -num if is_neg else num
    except ValueError:
        return 0.0

def normalized_name(name: str) -> str:
    if not name:
        return ""
    n = name.lower()
    # Remove special characters
    n = re.sub(r'[^a-z0-9\s]', '', n)
    # Remove common business suffixes
    suffixes = {'inc', 'llc', 'corp', 'corporation', 'ltd', 'co', 'gmbh', 'pc', 'and', 'the'}
    words = n.split()
    words = [w for w in words if w not in suffixes]
    return ' '.join(words).strip()

def lev_distance(s1: str, s2: str) -> int:
    if len(s1) < len(s2):
        return lev_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)
    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
    return previous_row[-1]

def similarity_ratio(s1: str, s2: str) -> float:
    n1 = normalized_name(s1)
    n2 = normalized_name(s2)
    if not n1 or not n2:
        return 0.0
    if n1 == n2:
        return 1.0
    dist = lev_distance(n1, n2)
    max_len = max(len(n1), len(n2))
    return 1.0 - (dist / max_len)

def load_file_as_df(file_bytes: bytes, filename: str) -> pd.DataFrame:
    if filename.lower().endswith(('.xlsx', '.xls')):
        df = pd.read_excel(io.BytesIO(file_bytes), header=None)
    else:
        try:
            text = file_bytes.decode('utf-8')
        except UnicodeDecodeError:
            text = file_bytes.decode('latin1')
        import csv
        reader = csv.reader(io.StringIO(text))
        rows = list(reader)
        max_cols = max(len(row) for row in rows) if rows else 0
        padded_rows = [row + [""] * (max_cols - len(row)) for row in rows]
        df = pd.DataFrame(padded_rows)
    return df

def extract_items_from_df(df: pd.DataFrame) -> list:
    items = []
    num_rows, num_cols = df.shape
    
    for r_idx in range(num_rows):
        row_cells = [df.iloc[r_idx, c_idx] for c_idx in range(num_cols)]
        row_str_cells = [("" if pd.isna(cell) else str(cell).strip()) for cell in row_cells]
        
        # Find label (first non-empty string cell that is not purely numeric/currency)
        label_idx = -1
        label_val = ""
        for c_idx, cell_str in enumerate(row_str_cells):
            if cell_str:
                cleaned_val = cell_str.replace('$', '').replace(',', '').replace('(', '').replace(')', '').strip()
                if any(c.isalpha() for c in cleaned_val) or cleaned_val == "":
                    label_idx = c_idx
                    label_val = cell_str
                    break
        
        if not label_val:
            continue
            
        # Filter out obvious header fluff
        label_upper = label_val.upper()
        if any(x in label_upper for x in ["AS OF", "DECEMBER", "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "TOTAL", "REPORT", "Page", "DATE", "DEBIT", "CREDIT", "PROFIT AND LOSS", "BALANCE SHEET"]):
            continue
            
        # Find amount column (usually the last numeric cell)
        amount_idx = -1
        amount_val = 0.0
        amount_str = ""
        for c_idx in range(num_cols - 1, label_idx, -1):
            cell_str = row_str_cells[c_idx]
            if cell_str:
                parsed = parse_amount(cell_str)
                cleaned = cell_str.replace('$', '').replace(',', '').replace('(', '').replace(')', '').strip()
                is_numeric = False
                try:
                    float(cleaned)
                    is_numeric = True
                except ValueError:
                    pass
                
                if is_numeric or parsed != 0.0:
                    amount_idx = c_idx
                    amount_val = parsed
                    amount_str = cell_str
                    break
        
        if amount_idx != -1:
            items.append({
                "row_index": r_idx + 1,
                "account_name": label_val,
                "amount": amount_val,
                "amount_str": amount_str
            })
    return items

def parse_trial_balance_df(df: pd.DataFrame) -> list:
    num_rows, num_cols = df.shape
    items = []
    for r_idx in range(num_rows):
        row_cells = [df.iloc[r_idx, c_idx] for c_idx in range(num_cols)]
        row_str_cells = [("" if pd.isna(cell) else str(cell).strip()) for cell in row_cells]
        
        label_idx = -1
        label_val = ""
        for c_idx, cell_str in enumerate(row_str_cells):
            if cell_str:
                cleaned_val = cell_str.replace('$', '').replace(',', '').replace('(', '').replace(')', '').strip()
                if any(c.isalpha() for c in cleaned_val) or cleaned_val == "":
                    label_idx = c_idx
                    label_val = cell_str
                    break
        
        if not label_val:
            continue
            
        label_upper = label_val.upper()
        if any(x in label_upper for x in ["AS OF", "TOTAL", "REPORT", "Page", "DATE", "DEBIT", "CREDIT", "PROFIT AND LOSS", "BALANCE SHEET"]):
            continue
            
        num_cells = []
        for c_idx in range(label_idx + 1, num_cols):
            cell_str = row_str_cells[c_idx]
            if cell_str:
                val = parse_amount(cell_str)
                cleaned = cell_str.replace('$', '').replace(',', '').replace('(', '').replace(')', '').strip()
                is_numeric = False
                try:
                    float(cleaned)
                    is_numeric = True
                except ValueError:
                    pass
                if is_numeric or val != 0.0:
                    num_cells.append((c_idx, val, cell_str))
        
        if len(num_cells) == 1:
            items.append({
                "row_index": r_idx + 1,
                "account_name": label_val,
                "amount": num_cells[0][1],
                "amount_str": num_cells[0][2],
                "debit": num_cells[0][1] if num_cells[0][1] >= 0 else 0.0,
                "credit": -num_cells[0][1] if num_cells[0][1] < 0 else 0.0
            })
        elif len(num_cells) >= 2:
            debit_val = num_cells[0][1]
            credit_val = num_cells[1][1]
            net_amount = debit_val - credit_val
            items.append({
                "row_index": r_idx + 1,
                "account_name": label_val,
                "amount": net_amount,
                "amount_str": f"Debit: {num_cells[0][2]}, Credit: {num_cells[1][2]}",
                "debit": debit_val,
                "credit": credit_val
            })
    return items

def analyze_reports(balance_sheet_bytes=None, balance_sheet_name=None,
                    pnl_bytes=None, pnl_name=None,
                    trial_balance_bytes=None, trial_balance_name=None) -> dict:
    
    issues = []
    all_account_names = set()
    
    # 1. Parse files
    bs_items = []
    pnl_items = []
    tb_items = []
    
    if balance_sheet_bytes and balance_sheet_name:
        try:
            df = load_file_as_df(balance_sheet_bytes, balance_sheet_name)
            bs_items = extract_items_from_df(df)
            for item in bs_items:
                all_account_names.add(item["account_name"])
        except Exception as e:
            issues.append({
                "type": "parsing_error",
                "title": "Balance Sheet Parse Error",
                "category": "Balance Sheet",
                "account_name": "N/A",
                "amount": 0.0,
                "explanation": f"Failed to parse Balance Sheet file: {str(e)}",
                "row_index": 0,
                "severity": "high"
            })
            
    if pnl_bytes and pnl_name:
        try:
            df = load_file_as_df(pnl_bytes, pnl_name)
            pnl_items = extract_items_from_df(df)
            for item in pnl_items:
                all_account_names.add(item["account_name"])
        except Exception as e:
            issues.append({
                "type": "parsing_error",
                "title": "P&L Parse Error",
                "category": "Profit & Loss",
                "account_name": "N/A",
                "amount": 0.0,
                "explanation": f"Failed to parse P&L file: {str(e)}",
                "row_index": 0,
                "severity": "high"
            })
            
    if trial_balance_bytes and trial_balance_name:
        try:
            df = load_file_as_df(trial_balance_bytes, trial_balance_name)
            tb_items = parse_trial_balance_df(df)
            for item in tb_items:
                all_account_names.add(item["account_name"])
        except Exception as e:
            issues.append({
                "type": "parsing_error",
                "title": "Trial Balance Parse Error",
                "category": "Trial Balance",
                "account_name": "N/A",
                "amount": 0.0,
                "explanation": f"Failed to parse Trial Balance file: {str(e)}",
                "row_index": 0,
                "severity": "high"
            })

    # --- Analysis Modules ---
    
    # Heuristics lists
    asset_keywords = ["CASH", "CHECKING", "SAVINGS", "BANK", "UNDEPOSITED", "ACCOUNTS RECEIVABLE", "A/R", "RECEIVABLE", "INVENTORY", "PREPAID", "EQUIPMENT", "ASSET", "PETTY CASH", "PAYPAL", "STRIPE"]
    contra_asset_keywords = ["DEPRECIATION", "AMORTIZATION", "CONTRA", "ALLOWANCE", "RESERVE"]
    
    uncategorized_keywords = ["UNCATEGORIZED", "ASK MY ACCOUNTANT", "SUSPENSE", "CLEARING", "UNKNOWN", "MISC", "MISCELLANEOUS"]
    deferred_revenue_keywords = ["DEFERRED REVENUE", "UNEARNED REVENUE", "DEFERRED INCOME", "UNEARNED INCOME"]
    reconciliation_keywords = ["UNRECONCILED", "DISCREPANCY", "DISCREPANCIES", "UNCLEARED", "DIFFERENCE"]

    # 1. Negative Balances
    # Rules: Asset accounts should be positive. If negative, flag.
    # Source: Balance Sheet and Trial Balance
    negative_balance_accounts = set()
    
    def check_negatives(items, report_cat):
        for item in items:
            name = item["account_name"]
            name_upper = name.upper()
            amt = item["amount"]
            
            # Check if it looks like an asset
            is_asset = any(k in name_upper for k in asset_keywords)
            is_contra = any(k in name_upper for k in contra_asset_keywords)
            
            if is_asset and not is_contra and amt < -0.01:
                key = (name, amt, report_cat)
                if key not in negative_balance_accounts:
                    negative_balance_accounts.add(key)
                    severity = "high" if any(x in name_upper for x in ["CASH", "CHECKING", "SAVINGS", "BANK"]) else "medium"
                    explanation = f"Account '{name}' has a negative balance of ${amt:,.2f}. Asset accounts (especially bank and cash accounts) should normally have a positive balance. A negative bank balance usually indicates an overdraft or reconciliation discrepancy."
                    if "RECEIVABLE" in name_upper or "A/R" in name_upper:
                        explanation = f"Accounts Receivable '{name}' has a negative balance of ${amt:,.2f}. This suggests customers were overpaid, or there are unapplied credit memos/prepayments that need to be cleared."
                    
                    issues.append({
                        "type": "negative_balances",
                        "title": f"Negative Asset Balance: {name}",
                        "category": report_cat,
                        "account_name": name,
                        "amount": amt,
                        "explanation": explanation,
                        "row_index": item["row_index"],
                        "severity": severity
                    })

    check_negatives(bs_items, "Balance Sheet")
    check_negatives(tb_items, "Trial Balance")

    # 2. Uncategorized Transactions
    # Rules: Look for accounts with "Uncategorized", "Suspense", "Ask My Accountant", etc. with non-zero balances.
    # Source: All reports
    for items, cat in [(bs_items, "Balance Sheet"), (pnl_items, "Profit & Loss"), (tb_items, "Trial Balance")]:
        for item in items:
            name = item["account_name"]
            name_upper = name.upper()
            amt = item["amount"]
            
            if any(k in name_upper for k in uncategorized_keywords) and abs(amt) > 0.01:
                issues.append({
                    "type": "uncategorized_transactions",
                    "title": f"Uncategorized Account Balance: {name}",
                    "category": cat,
                    "account_name": name,
                    "amount": amt,
                    "explanation": f"The account '{name}' contains a balance of ${amt:,.2f}. Transactions should not be left in uncategorized, suspense, or 'Ask My Accountant' accounts as they distort financial metrics and are unallowable for tax reporting without proper categorization.",
                    "row_index": item["row_index"],
                    "severity": "high" if cat == "Profit & Loss" else "medium"
                })

    # 3. Duplicate Vendors
    # Rules: Identify vendor/customer names that are very similar.
    # Source: Gathered all names from reports
    name_list = sorted(list(all_account_names))
    processed_pairs = set()
    for i in range(len(name_list)):
        for j in range(i + 1, len(name_list)):
            name1 = name_list[i]
            name2 = name_list[j]
            
            # Avoid comparing short/empty strings or general terms
            if len(name1) < 4 or len(name2) < 4:
                continue
            
            # Skip if they have the same normalized name (handled as exact or trivial)
            n1 = normalized_name(name1)
            n2 = normalized_name(name2)
            if not n1 or not n2 or n1 == n2:
                continue
                
            # If one is a substring of another or fuzzy match ratio is high
            ratio = similarity_ratio(name1, name2)
            if ratio >= 0.82:
                pair_key = tuple(sorted([name1, name2]))
                if pair_key not in processed_pairs:
                    processed_pairs.add(pair_key)
                    issues.append({
                        "type": "duplicate_vendors",
                        "title": "Potential Duplicate Vendor / Account",
                        "category": "Cross-Report",
                        "account_name": f"{name1} / {name2}",
                        "amount": 0.0,
                        "explanation": f"The names '{name1}' and '{name2}' are very similar (fuzzy match score: {ratio:.0%}). They may represent duplicate vendor entries in QuickBooks, which leads to fragmented spending records and potential double payments.",
                        "row_index": 0,
                        "severity": "medium"
                    })

    # 4. Deferred Revenue Issues
    # Rules: Check if Deferred Revenue is classified correctly (Balance Sheet liability).
    # If in P&L, flag. If in Balance Sheet and negative, flag.
    # Source: All reports
    for items, cat in [(bs_items, "Balance Sheet"), (pnl_items, "Profit & Loss"), (tb_items, "Trial Balance")]:
        for item in items:
            name = item["account_name"]
            name_upper = name.upper()
            amt = item["amount"]
            
            if any(k in name_upper for k in deferred_revenue_keywords):
                if cat == "Profit & Loss":
                    issues.append({
                        "type": "deferred_revenue_issues",
                        "title": f"Deferred Revenue on P&L: {name}",
                        "category": cat,
                        "account_name": name,
                        "amount": amt,
                        "explanation": f"The Deferred Revenue account '{name}' was found on the Profit & Loss statement with an amount of ${amt:,.2f}. Deferred Revenue is a liability and MUST be classified on the Balance Sheet. Placing it on the P&L incorrectly recognizes unearned income or hides expenses.",
                        "row_index": item["row_index"],
                        "severity": "high"
                    })
                elif cat in ["Balance Sheet", "Trial Balance"] and amt < -0.01:
                    issues.append({
                        "type": "deferred_revenue_issues",
                        "title": f"Negative Deferred Revenue: {name}",
                        "category": cat,
                        "account_name": name,
                        "amount": amt,
                        "explanation": f"Deferred Revenue '{name}' has a negative balance of ${amt:,.2f}. Since deferred revenue is a liability (normally a credit balance, represented as positive on reports), a negative balance is highly unusual. It implies that more revenue was recognized than was deferred, or that debit adjustments were made in error.",
                        "row_index": item["row_index"],
                        "severity": "medium"
                    })

    # 5. Unreconciled Accounts
    # Rules: Look for accounts with "Unreconciled", "Difference", "Uncleared", etc. with non-zero balances.
    # Also check if Trial Balance as a whole is unbalanced.
    # Source: All reports
    for items, cat in [(bs_items, "Balance Sheet"), (pnl_items, "Profit & Loss"), (tb_items, "Trial Balance")]:
        for item in items:
            name = item["account_name"]
            name_upper = name.upper()
            amt = item["amount"]
            
            if any(k in name_upper for k in reconciliation_keywords) and abs(amt) > 0.01:
                issues.append({
                    "type": "unreconciled_accounts",
                    "title": f"Unreconciled Difference Found: {name}",
                    "category": cat,
                    "account_name": name,
                    "amount": amt,
                    "explanation": f"The account '{name}' has an unreconciled balance of ${amt:,.2f}. Unreconciled or uncleared discrepancies should be investigated immediately, as they indicate a mismatch between bank records and the ledger.",
                    "row_index": item["row_index"],
                    "severity": "high"
                })
                
    # Check Trial Balance overall imbalance
    if tb_items:
        total_debits = sum(item.get("debit", 0.0) for item in tb_items)
        total_credits = sum(item.get("credit", 0.0) for item in tb_items)
        tb_difference = abs(total_debits - total_credits)
        if tb_difference > 0.01:
            issues.append({
                "type": "unreconciled_accounts",
                "title": "Trial Balance Out of Balance",
                "category": "Trial Balance",
                "account_name": "Trial Balance Totals",
                "amount": tb_difference,
                "explanation": f"The Trial Balance does not balance. Total Debits are ${total_debits:,.2f} and Total Credits are ${total_credits:,.2f}, resulting in a difference of ${tb_difference:,.2f}. A Trial Balance must always balance (Debits = Credits). An imbalance indicates a severe corrupt database or journal entry error in QuickBooks.",
                "row_index": 0,
                "severity": "high"
            })

    # Summary Stats
    scanned_files = []
    if balance_sheet_bytes: scanned_files.append("Balance Sheet")
    if pnl_bytes: scanned_files.append("Profit & Loss (P&L)")
    if trial_balance_bytes: scanned_files.append("Trial Balance")
    
    return {
        "success": True,
        "scanned_files": scanned_files,
        "total_issues": len(issues),
        "issues": issues,
        "summary": {
            "negative_balances": len([i for i in issues if i["type"] == "negative_balances"]),
            "uncategorized_transactions": len([i for i in issues if i["type"] == "uncategorized_transactions"]),
            "duplicate_vendors": len([i for i in issues if i["type"] == "duplicate_vendors"]),
            "deferred_revenue_issues": len([i for i in issues if i["type"] == "deferred_revenue_issues"]),
            "unreconciled_accounts": len([i for i in issues if i["type"] == "unreconciled_accounts"])
        }
    }
