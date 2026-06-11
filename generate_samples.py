import os

def create_samples():
    output_dir = "/home/team/shared/sample_reports"
    os.makedirs(output_dir, exist_ok=True)
    
    # 1. Balance Sheet Sample
    bs_content = """Balance Sheet
My Great Company Inc.
As of December 31, 2025
,,
ASSETS,,
Current Assets,,
Checking Account (1010),,"(1,234.56)"
Savings Account (1020),,5000.00
Accounts Receivable (1200),,-150.00
Undeposited Funds (1400),,250.00
Total Current Assets,,3865.44
,,
Fixed Assets,,
Equipment (1800),,15000.00
Accumulated Depreciation (1810),,"(12,000.00)"
Total Fixed Assets,,3000.00
,,
TOTAL ASSETS,,6865.44
,,
LIABILITIES AND EQUITY,,
Current Liabilities,,
Accounts Payable (2000),,1200.00
Credit Card (2100),,350.00
Deferred Revenue (2150),,"(2,500.00)"
Total Current Liabilities,,"(950.00)"
,,
TOTAL LIABILITIES AND EQUITY,,6865.44
"""
    
    # 2. P&L Sample
    pnl_content = """Profit and Loss
My Great Company Inc.
January 1 - December 31, 2025
,,
Ordinary Income/Expense,,
Income,,
Product Sales (4000),,45000.00
Services Income (4100),,12500.00
Deferred Revenue (4150),,3500.00
Total Income,,61000.00
,,
Cost of Goods Sold,,
COGS (5000),,15000.00
Total COGS,,15000.00
,,
Gross Profit,,46000.00
,,
Expense,,
Rent Expense (6100),,12000.00
Utilities (6200),,1800.00
Uncategorized Expense (6800),,450.00
Ask My Accountant (6900),,1200.00
Total Expense,,15450.00
,,
Net Ordinary Income,,30550.00
NET INCOME,,30550.00
"""

    # 3. Trial Balance Sample
    tb_content = """Trial Balance
My Great Company Inc.
As of December 31, 2025
,,
Account,Debit,Credit
Checking Account (1010),,1234.56
Savings Account (1020),5000.00,
Accounts Receivable (1200),,150.00
Accounts Payable (2000),,1200.00
Product Sales (4000),,45000.00
Rent Expense (6100),12000.00,
Uncategorized Expense (6800),450.00,
Amazon,150.00,
Amazon.com,250.00,
Reconciliation Discrepancies (8010),120.00,
TOTAL,17970.00,17980.00
"""

    with open(os.path.join(output_dir, "sample_balance_sheet.csv"), "w") as f:
        f.write(bs_content)
        
    with open(os.path.join(output_dir, "sample_pnl.csv"), "w") as f:
        f.write(pnl_content)
        
    with open(os.path.join(output_dir, "sample_trial_balance.csv"), "w") as f:
        f.write(tb_content)
        
    print(f"Sample QuickBooks reports successfully created in {output_dir}")

if __name__ == "__main__":
    create_samples()
