package com.ibizabroker.bibliotheque.service;

import com.ibizabroker.bibliotheque.dao.BooksRepository;
import com.ibizabroker.bibliotheque.dao.BorrowRepository;
import com.ibizabroker.bibliotheque.dao.UsersRepository;
import com.ibizabroker.bibliotheque.entity.Books;
import com.ibizabroker.bibliotheque.entity.Borrow;
import com.ibizabroker.bibliotheque.entity.Users;
import com.ibizabroker.bibliotheque.exceptions.BadRequestException;
import com.ibizabroker.bibliotheque.exceptions.BusinessException;
import com.ibizabroker.bibliotheque.exceptions.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Calendar;
import java.util.Date;
import java.util.List;

@Service
public class BorrowService {

    @Autowired
    private BorrowRepository borrowRepository;

    @Autowired
    private UsersRepository usersRepository;

    @Autowired
    private BooksRepository booksRepository;

    @Transactional
    public String borrowBook(Borrow borrow) {
        if (borrow.getBookId() == null) {
            throw new BadRequestException("bookId est obligatoire.");
        }
        if (borrow.getUserId() == null) {
            throw new BadRequestException("userId est obligatoire.");
        }

        Users user = usersRepository.findById(borrow.getUserId())
                .orElseThrow(() -> new NotFoundException("Aucun utilisateur trouvé avec l'id " + borrow.getUserId() + "."));
        Books book = booksRepository.findById(borrow.getBookId())
                .orElseThrow(() -> new NotFoundException("Aucun livre trouvé avec l'id " + borrow.getBookId() + "."));

        if (book.getNoOfCopies() == null || book.getNoOfCopies() < 1) {
            throw new BusinessException("Le livre \"" + book.getBookName() + "\" n'est plus disponible.");
        }

        book.borrowBook();
        booksRepository.save(book);

        Date currentDate = new Date();
        Calendar c = Calendar.getInstance();
        c.setTime(currentDate);
        c.add(Calendar.DATE, 7);
        Date dueDate = c.getTime();

        borrow.setIssueDate(currentDate);
        borrow.setDueDate(dueDate);
        borrowRepository.save(borrow);

        return user.getName() + " a emprunté une copie de \"" + book.getBookName() + "\".";
    }

    @Transactional(readOnly = true)
    public List<Borrow> getAllBorrow() {
        return borrowRepository.findAll();
    }

    @Transactional
    public Borrow returnBook(Borrow borrow) {
        if (borrow.getBorrowId() == null) {
            throw new BadRequestException("borrowId est obligatoire.");
        }

        Borrow borrowBook = borrowRepository.findById(borrow.getBorrowId())
                .orElseThrow(() -> new NotFoundException("Aucun emprunt trouvé avec l'id " + borrow.getBorrowId() + "."));
        Books book = booksRepository.findById(borrowBook.getBookId())
                .orElseThrow(() -> new NotFoundException("Aucun livre trouvé avec l'id " + borrowBook.getBookId() + "."));

        book.returnBook();
        booksRepository.save(book);

        borrowBook.setReturnDate(new Date());
        return borrowRepository.save(borrowBook);
    }

    @Transactional(readOnly = true)
    public List<Borrow> getBooksBorrowedByUser(Integer userId) {
        return borrowRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public List<Borrow> getBookBorrowHistory(Integer bookId) {
        return borrowRepository.findByBookId(bookId);
    }
}
